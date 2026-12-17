"""Fetch public RSS/Atom and verify extractive claims against primary HTML."""
import hashlib
import json
import re
import sys
import unicodedata
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from html.parser import HTMLParser
from urllib.parse import parse_qsl, urlencode, urljoin, urlparse, urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener
from xml.etree import ElementTree
from concurrent.futures import ThreadPoolExecutor
from collections import Counter

LIMIT = 2_000_000


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def fetch(url, hosts):
    target = urlparse(url)
    if (target.scheme != 'https' or target.hostname not in hosts
            or target.username or target.password or target.port not in (None, 443)):
        raise ValueError('URL outside configured HTTPS source hosts')
    request = Request(url, headers={'User-Agent': 'DefencePathshalaEditorial/2.1'})
    with build_opener(NoRedirect()).open(request, timeout=12) as response:
        data = response.read(LIMIT + 1)
        if len(data) > LIMIT:
            raise ValueError('Source response exceeds limit')
        return data, response.headers.get_content_charset() or 'utf-8', response.headers.get_content_type()


def when(value):
    try:
        date = datetime.fromisoformat(value.replace('Z', '+00:00'))
    except ValueError:
        date = parsedate_to_datetime(value)
    if date.tzinfo is None:
        raise ValueError('Source timestamp needs a timezone')
    return date.astimezone(timezone.utc)


def normalized(text):
    return ' '.join(text.split())


def discover(feed, window):
    url = feed['url']
    try:
        data, _, _ = fetch(url, {urlparse(url).hostname})
        if re.search(br'<!\s*(?:DOCTYPE|ENTITY)', data, re.I):
            raise ValueError('DTD is unsupported')
        root = ElementTree.fromstring(data)
        entries = [node for node in root.iter() if node.tag.split('}')[-1] in ('item', 'entry')]
        start, end = when(window['start']), when(window['end'])
        candidates, timestamps = [], []
        for entry in entries:
            fields = {node.tag.split('}')[-1]: node for node in entry}
            links = [node for node in entry if node.tag.split('}')[-1] == 'link'
                     and node.get('rel', 'alternate') == 'alternate']
            date = next((fields[key].text for key in ('pubDate', 'published', 'date') if key in fields), None)
            if not date or not links or 'title' not in fields:
                continue
            published = when(date)
            link = links[0]
            href = canonical_url(link.get('href') or link.text)
            if not href or not normalized(fields['title'].text or ''):
                continue
            timestamps.append(published)
            if start <= published < end and href and fields['title'].text:
                candidates.append({'title': normalized(fields['title'].text), 'url': href,
                                   'publishedAt': published.isoformat(), 'feed': url})
        covers_start = bool(timestamps) and min(timestamps) <= start <= max(timestamps)
        return ({'url': url, 'group': feed['group'],
                 'status': 'checked' if covers_start else 'limited_history',
                 'linkCount': len(candidates), 'kind': 'feed', **({'directory': feed['directory']} if 'directory' in feed else {})}, candidates)
    except (ValueError, OSError, ElementTree.ParseError, OverflowError, TypeError):
        return ({'url': url, 'group': feed['group'], 'status': 'unavailable'}, [])


class VisibleText(HTMLParser):
    excluded = {'script', 'style', 'template', 'noscript', 'nav', 'footer', 'header', 'head', 'aside'}
    breaks = {'p', 'div', 'li', 'br', 'tr', 'td', 'section', 'h1', 'h2', 'h3'}

    def __init__(self):
        super().__init__()
        self.parts = []
        self.hidden = []

    def handle_starttag(self, tag, attrs):
        if tag in self.excluded:
            self.hidden.append(tag)
        elif tag in self.breaks:
            self.parts.append(' ')

    def handle_endtag(self, tag):
        if self.hidden and tag == self.hidden[-1]:
            self.hidden.pop()
        elif tag in self.breaks:
            self.parts.append(' ')

    def handle_data(self, data):
        if not self.hidden:
            self.parts.append(data)


def verify_page(url, hosts):
    data, encoding, media = fetch(url, hosts)
    if media not in ('text/html', 'application/xhtml+xml', 'text/plain'):
        raise ValueError('Unsupported primary source format')
    text = data.decode(encoding)
    if media != 'text/plain':
        parser = VisibleText()
        parser.feed(text)
        text = ''.join(parser.parts)
    result = {'text': normalized(text), 'sha256': hashlib.sha256(data).hexdigest(),
              'checkedAt': datetime.now(timezone.utc).isoformat()}
    host = urlparse(url).hostname
    if host in INDIA_HOSTS and media != 'text/plain':
        publisher = 'pib' if host.endswith('pib.gov.in') else 'rbi'
        try:
            result['publishedAt'] = primary_timestamp(parse_html(data, encoding, media), publisher).isoformat()
        except ValueError:
            pass
    return result


PIB_INDEX = 'https://www.pib.gov.in/AllRelease.aspx?reg=3&lang=1'
RBI_ARCHIVE = 'https://www.rbi.org.in/Scripts/BS_PressReleaseDisplay.aspx'
RBI_DIRECTORY = 'https://www.rbi.org.in/Scripts/rss.aspx'
INDIA_HOSTS = {'pib.gov.in', 'www.pib.gov.in', 'rbi.org.in', 'www.rbi.org.in'}
IST = timezone(timedelta(hours=5, minutes=30))
MAX_SHORTLIST = 96

PIB_DATE = re.compile(r'\bPosted\s+on\s*:\s*(\d{1,2}\s+[A-Za-z]{3,9}\s+\d{4})\b', re.I)
RBI_DATE = re.compile(r'\b([A-Za-z]{3,9}\s+\d{1,2},\s*\d{4})\b')
PIB_TIME = re.compile(
    r'\bPosted\s+on\s*:\s*(\d{1,2}\s+[A-Za-z]{3,9}\s+\d{4})\s+'
    r'(\d{1,2}:\d{2}(?::\d{2})?)\s*([AP]M)\b', re.I)


def calendar_date(value, publisher):
    for fmt in (('%d %b %Y', '%d %B %Y') if publisher == 'pib' else ('%b %d, %Y', '%B %d, %Y')):
        try:
            return datetime.strptime(normalized(value), fmt).date()
        except ValueError:
            pass
    raise ValueError('Unrecognized official release date')


def safe_href(base, href, hosts):
    try:
        url = urlsplit(urljoin(base, href.strip()))
        if (url.scheme == 'https' and url.hostname in hosts and not url.username
                and not url.password and url.port in (None, 443)):
            return url._replace(netloc=url.hostname, fragment='').geturl()
    except ValueError:
        pass
    return None


def canonical_url(url):
    if not isinstance(url, str):
        return None
    try:
        host = urlsplit(url).hostname
    except ValueError:
        return None
    url = safe_href('', url, {host}) if host else None
    if not url:
        return None
    parsed = urlsplit(url)
    pairs = parse_qsl(parsed.query)
    fields = {key.lower(): value for key, value in pairs}
    path = parsed.path.lower()
    if (parsed.hostname in ('pib.gov.in', 'www.pib.gov.in')
            and path.rsplit('/', 1)[-1] in ('pressreleasepage.aspx', 'pressreleasedetail.aspx',
                                           'pressrelesedetail.aspx', 'pressrelesedetailm.aspx')
            and re.fullmatch(r'\d{1,12}', fields.get('prid', ''))):
        return 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=' + fields['prid'] + '&lang=1&reg=3'
    if (parsed.hostname in ('rbi.org.in', 'www.rbi.org.in')
            and path == '/scripts/bs_pressreleasedisplay.aspx'
            and re.fullmatch(r'\d{1,12}', fields.get('prid', ''))):
        return 'https://www.rbi.org.in/Scripts/BS_PressReleaseDisplay.aspx?prid=' + fields['prid']
    return parsed._replace(query=urlencode(([(k, v) for k, v in pairs if not k.lower().startswith('utm_')]))).geturl()


class OfficialHTML(HTMLParser):
    def __init__(self):
        super().__init__()
        self.parts = []
        self.links = []
        self.headings = []
        self.published = []
        self.anchor = None
        self.heading = None
        self.hidden = None
        self.text_offset = 0

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if self.hidden:
            return
        if tag in ('script', 'style', 'template', 'noscript'):
            self.hidden = tag
            return
        if tag in ('li', 'tr', 'td', 'p', 'div', 'br', 'h1', 'h2', 'h3', 'h4'):
            self.handle_data(' ')
        if tag == 'a' and attrs.get('href'):
            self.anchor = (attrs['href'], self.text_offset)
        if tag in ('h1', 'h2', 'h3', 'h4'):
            self.heading = (tag, self.text_offset)
        if tag in ('meta', 'time') and (
            attrs.get('property') == 'article:published_time' or attrs.get('itemprop') == 'datePublished'
        ):
            stamp = attrs.get('content') or attrs.get('datetime')
            if stamp:
                self.published.append(stamp)

    def handle_endtag(self, tag):
        if self.hidden:
            if tag == self.hidden:
                self.hidden = None
            return
        if tag == 'a' and self.anchor:
            self.links.append((*self.anchor, self.text_offset))
            self.anchor = None
        if self.heading and tag == self.heading[0]:
            self.headings.append((*self.heading, self.text_offset))
            self.heading = None
        if tag in ('li', 'tr', 'td', 'p', 'div', 'h1', 'h2', 'h3', 'h4'):
            self.handle_data(' ')

    def handle_data(self, data):
        if not self.hidden:
            self.parts.append(data)
            self.text_offset += len(data)

    @property
    def text(self):
        return ''.join(self.parts)


def parse_html(data, encoding, media):
    if media not in ('text/html', 'application/xhtml+xml'):
        raise ValueError('Expected an official HTML page')
    page = OfficialHTML()
    page.feed(data.decode(encoding))
    page.close()
    return page


def release_identity(url, publisher):
    p = urlsplit(url)
    if publisher == 'pib':
        return p.hostname == 'www.pib.gov.in' and p.path == '/PressReleasePage.aspx' and 'PRID=' in p.query
    return p.hostname == 'www.rbi.org.in' and p.path == '/Scripts/BS_PressReleaseDisplay.aspx' and 'prid=' in p.query


def index_entries(page, publisher, url):
    text = page.text
    links = []
    for href, start, end in page.links:
        resolved = safe_href(url, href, INDIA_HOSTS)
        if resolved:
            canonical = canonical_url(resolved)
            if release_identity(canonical, publisher) and normalized(text[start:end]):
                links.append((canonical, start, end))
    entries = []
    prior_end = 0
    headings = iter(page.headings)
    heading = next(headings, None)
    ministry = None
    for index, (canonical, start, end) in enumerate(links):
        if publisher == 'pib':
            while heading and heading[2] <= start:
                tag, left, right = heading
                if tag in ('h3', 'h4'):
                    ministry = normalized(text[left:right])
                heading = next(headings, None)
            stop = links[index + 1][1] if index + 1 < len(links) else end + 220
            stamp = PIB_DATE.search(normalized(text[end:min(stop, end + 220)]))
            date = calendar_date(stamp.group(1), publisher) if stamp else None
        else:
            stamps = RBI_DATE.findall(normalized(text[prior_end:start]))
            if stamps:
                date = calendar_date(stamps[-1], publisher)
            elif not entries:
                date = None
            ministry = 'Reserve Bank of India'
        entries.append({'url': canonical, 'title': normalized(text[start:end]), 'ministry': ministry,
                        'listingDate': date, 'index': url})
        prior_end = end
    return entries


def primary_timestamp(page, publisher):
    timestamps = set()
    for stamp in page.published:
        timestamps.add(when(stamp))
    if publisher == 'pib':
        for date, clock, meridiem in PIB_TIME.findall(normalized(page.text)):
            fmt = '%I:%M:%S%p' if clock.count(':') == 2 else '%I:%M%p'
            exact = datetime.strptime(clock + meridiem.upper(), fmt).time()
            timestamps.add(datetime.combine(calendar_date(date, publisher), exact, IST).astimezone(timezone.utc))
    if len(timestamps) != 1:
        raise ValueError('Missing, ambiguous or conflicting publication timestamp')
    return timestamps.pop()


def title_key(value):
    return re.sub(r'[^\w]+', ' ', unicodedata.normalize('NFKC', value).casefold()).strip()


def official_candidate(item, publisher):
    try:
        url = item['url']
        data, encoding, media = fetch(url, {urlparse(url).hostname})
        page = parse_html(data, encoding, media)
    except (ValueError, OSError, OverflowError, TypeError):
        return None, 'unavailable'
    try:
        published = primary_timestamp(page, publisher)
    except ValueError:
        return None, 'timestamp'
    if published.astimezone(IST).date() != item['listingDate']:
        return None, 'date_mismatch'
    indexed = title_key(item['title'])
    headings = [normalized(page.text[left:right]) for _, left, right in page.headings]
    matches = [headline for headline in headings if title_key(headline) == indexed]
    if item['title'].endswith(('...', '…')) and len(indexed) >= 40:
        matches = [headline for headline in headings if title_key(headline).startswith(indexed)]
    if not matches and (item['title'].endswith(('...', '…')) or indexed not in title_key(page.text)):
        return None, 'headline'
    return ({**item, 'title': matches[0] if matches else item['title'],
             'listingDate': item['listingDate'].isoformat(), 'publishedAt': published.isoformat(),
             'primarySha256': hashlib.sha256(data).hexdigest(), 'verifiedAt': datetime.now(timezone.utc).isoformat()}, None)


def discover_official_index(publisher, window):
    url = PIB_INDEX if publisher == 'pib' else RBI_ARCHIVE
    report = {'url': url, 'group': 'india', 'kind': 'official_html', 'status': 'unavailable'}
    try:
        start, end = when(window['start']), when(window['end'])
        start_day, end_day = start.astimezone(IST).date(), end.astimezone(IST).date()
        page = parse_html(*fetch(url, {urlparse(url).hostname}))
        unique = {}
        entries = index_entries(page, publisher, url)
        for entry in entries:
            existing = unique.get(entry['url'])
            if existing and existing['listingDate'] != entry['listingDate']:
                raise ValueError('Conflicting index dates')
            unique.setdefault(entry['url'], entry)
        dates = [item['listingDate'] for item in unique.values()]
        shortlist = [item for item in unique.values()
                     if item['listingDate'] and start_day <= item['listingDate'] <= end_day]
        report.update(listed=len(unique), shortlisted=len(shortlist))
        if not dates or None in dates or not 0 < len(shortlist) <= MAX_SHORTLIST:
            return {**report, 'status': 'limited_history'}, []
        covered = min(dates) <= start_day and max(dates) >= end_day
        if publisher == 'pib':
            declared = re.search(r'Displaying\s+([\d,]+)\s+Press Releases\s+All Ministry\s+for\s+ALL dates',
                                 normalized(page.text), re.I)
            count = int(declared.group(1).replace(',', '')) if declared else None
            report.update(declared=count, parsedRows=len(entries))
            covered = covered and count == len(entries)
        else:
            covered = covered and all(newer >= older for newer, older in zip(dates, dates[1:]))
        with ThreadPoolExecutor(max_workers=8) as pool:
            checked = list(pool.map(lambda item: official_candidate(item, publisher), shortlist))
        candidates = [item for item, _ in checked if item and start <= when(item['publishedAt']) < end]
        reasons = Counter(reason for _, reason in checked if reason)
        report.update(verified=len(checked) - sum(reasons.values()), linkCount=len(candidates), rejected=dict(reasons))
        if covered and not reasons and datetime.now(timezone.utc) >= end and candidates:
            report['status'] = 'checked'
        else:
            report['status'] = 'limited_history'
        return report, candidates
    except (ValueError, OSError, OverflowError, TypeError):
        return report, []


def rbi_feed_directory():
    page = parse_html(*fetch(RBI_DIRECTORY, {'www.rbi.org.in'}))
    urls = {}
    for href, start, end in page.links:
        target = safe_href(RBI_DIRECTORY, href, {'rbi.org.in', 'www.rbi.org.in'})
        if target and re.fullmatch(r'/[a-z_]+rss\.xml', urlparse(target).path.lower()):
            urls[target] = normalized(page.text[start:end])
    return urls

def main(request):
    if request['operation'] == 'discover':
        feeds = request.get('feeds', [])
        if not isinstance(feeds, list) or len(feeds) > 16:
            raise ValueError('Configure at most 16 feed endpoints')
        try:
            directory = rbi_feed_directory()
        except (ValueError, OSError, OverflowError, TypeError):
            directory = {}
        feeds = feeds + [{'url': url, 'group': 'india', 'directory': RBI_DIRECTORY}
                         for url, name in directory.items() if name.casefold() == 'press releases'][:2]
        with ThreadPoolExecutor(max_workers=8) as pool:
            tasks = [pool.submit(discover, feed, request['window']) for feed in feeds]
            tasks += [pool.submit(discover_official_index, publisher, request['window']) for publisher in ('pib', 'rbi')]
            results = [task.result() for task in tasks]
        candidates = {}
        conflicts = set()
        for _, items in results:
            for item in items:
                url = canonical_url(item['url'])
                if not url:
                    continue
                previous = candidates.get(url)
                if previous and when(previous['publishedAt']) != when(item['publishedAt']):
                    conflicts.add(url)
                if not previous or 'primarySha256' in item:
                    candidates[url] = {**item, 'url': url}
                if previous:
                    provenance = set(previous.get('discoveredVia', []))
                    provenance.update(value for value in (previous.get('feed'), previous.get('index'),
                                      item.get('feed'), item.get('index')) if value)
                    candidates[url]['discoveredVia'] = sorted(provenance)
        coverage = [status for status, _ in results]
        if conflicts:
            for status, items in results:
                if any(canonical_url(item['url']) in conflicts for item in items):
                    status['status'] = 'conflicting_timestamps'
        return {'window': request['window'], 'coverage': coverage,
                'candidates': [item for url, item in candidates.items() if url not in conflicts],
                'rbiFeeds': directory}
    urls = request['urls']
    if not 1 <= len(urls) <= 16:
        raise ValueError('Expected 1–16 primary sources')
    with ThreadPoolExecutor(max_workers=6) as pool:
        pages = pool.map(lambda url: verify_page(url, request['hosts']), urls)
        return dict(zip(urls, pages, strict=True))


if __name__ == '__main__':
    print(json.dumps(main(json.load(sys.stdin)), ensure_ascii=False))
