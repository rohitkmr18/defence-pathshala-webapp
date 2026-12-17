import importlib.util
from pathlib import Path
from unittest import TestCase, main, mock

spec = importlib.util.spec_from_file_location(
    'sources', Path(__file__).with_name('current-affairs-sources.py'))
sources = importlib.util.module_from_spec(spec)
spec.loader.exec_module(sources)


class SourcesTest(TestCase):
    def test_discovery_filters_exclusive_end_and_reports_thin_history(self):
        window = {'start': '2026-11-27T03:30:00Z', 'end': '2026-11-28T03:30:00Z'}
        feed = {'group': 'india', 'url': 'https://pib.gov.in/rss'}
        items = [
            ('before', 'Fri, 27 Nov 2026 03:29:59 GMT'),
            ('opening', 'Fri, 27 Nov 2026 03:30:00 GMT'),
            ('closing', 'Sat, 28 Nov 2026 03:30:00 GMT'),
        ]
        def document(entries):
            return ('<rss><channel>' + ''.join(
                f'<item><title>{title}</title><link>https://pib.gov.in/{title}</link>'
                f'<pubDate>{stamp}</pubDate></item>' for title, stamp in entries
            ) + '</channel></rss>').encode()
        with mock.patch.object(sources, 'fetch', return_value=(document(items), 'utf-8', 'application/xml')):
            coverage, candidates = sources.discover(feed, window)
        self.assertEqual(coverage['status'], 'checked')
        self.assertEqual([item['title'] for item in candidates], ['opening'])
        with mock.patch.object(sources, 'fetch', return_value=(document(items[-1:]), 'utf-8', 'application/xml')):
            coverage, _ = sources.discover(feed, window)
        self.assertEqual(coverage['status'], 'limited_history')

    def test_verification_excludes_non_editorial_markup(self):
        markup = b'<head><title>Hidden</title></head><script>Injected</script><main><p>Real &amp; public.</p></main>'
        with mock.patch.object(sources, 'fetch', return_value=(markup, 'utf-8', 'text/html')):
            page = sources.verify_page('https://pib.gov.in/record', {'pib.gov.in'})
        self.assertEqual(page['text'], 'Real & public.')
        self.assertEqual(len(page['sha256']), 64)
        with self.assertRaisesRegex(ValueError, 'outside configured'):
            sources.fetch('https://example.invalid', {'pib.gov.in'})

    def test_pib_index_resolves_exact_primary_times_and_rejects_incomplete_coverage(self):
        index = (
            '<p>Displaying 3 Press Releases All Ministry for ALL dates of November-2026</p>'
            '<h3>Ministry of Statistics</h3><ul>'
            '<li><a href="/PressReleasePage.aspx?PRID=3">After cutoff</a> Posted on: 28 Nov 2026</li>'
            '<li><a href="/PressReleasePage.aspx?PRID=2">In window</a> Posted on: 27 Nov 2026</li>'
            '<li><a href="/PressReleasePage.aspx?PRID=1">Before cutoff</a> Posted on: 27 Nov 2026</li>'
            '</ul>'
        )
        pages = {
            '1': '<h2>Before cutoff</h2><p>Posted On: 27 NOV 2026 8:59AM</p>',
            '2': '<h2>In window</h2><p>Posted On: 27 NOV 2026 9:00AM</p>',
            '3': '<h2>After cutoff</h2><p>Posted On: 28 NOV 2026 9:00AM</p>',
        }
        window = {'start': '2026-11-27T03:30:00Z', 'end': '2026-11-28T03:30:00Z'}

        def html(url, _):
            content = index if url == sources.PIB_INDEX else pages[sources.urlparse(url).query.split('&')[0].split('=')[1]]
            return content.encode(), 'utf-8', 'text/html'

        with mock.patch.object(sources, 'fetch', side_effect=html):
            report, items = sources.discover_official_index('pib', window)
            self.assertEqual(report['status'], 'checked')
            self.assertEqual(report['verified'], 3)
            self.assertEqual([item['title'] for item in items], ['In window'])
            self.assertEqual(items[0]['ministry'], 'Ministry of Statistics')
            index = index.replace('Displaying 3', 'Displaying 4')
            self.assertEqual(sources.discover_official_index('pib', window)[0]['status'], 'limited_history')
            index = index.replace('Displaying 4', 'Displaying 3')
            pages['2'] = '<h2>In window</h2><p>Posted On: 27 NOV 2026</p>'
            self.assertEqual(sources.discover_official_index('pib', window)[0]['status'], 'limited_history')

    def test_rbi_archive_and_feed_directory_preserve_official_identity(self):
        archive = (
            '<table><tr><td>Nov 28, 2026</td></tr>'
            '<tr><td><a href="?prid=2">Release two</a></td></tr>'
            '<tr><td>Nov 27, 2026</td></tr>'
            '<tr><td><a href="?prid=1">Release one</a></td></tr></table>'
        )
        page = sources.parse_html(archive.encode(), 'utf-8', 'text/html')
        items = sources.index_entries(page, 'rbi', sources.RBI_ARCHIVE)
        self.assertEqual([item['listingDate'].isoformat() for item in items], ['2026-11-28', '2026-11-27'])
        self.assertTrue(all(item['ministry'] == 'Reserve Bank of India' for item in items))
        directory = b'<a href="/pressreleases_rss.xml">Press Releases</a><a href="https://evil.example/tenders_rss.xml">Tenders</a>'
        with mock.patch.object(sources, 'fetch', return_value=(directory, 'utf-8', 'text/html')):
            self.assertEqual(sources.rbi_feed_directory(), {'https://www.rbi.org.in/pressreleases_rss.xml': 'Press Releases'})

    def test_conflicting_times_and_cross_source_duplicate_release(self):
        url = 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=1&lang=1&reg=3'
        variant = 'https://pib.gov.in/PressReleasePage.aspx?lang=2&PRID=1#content'
        stamp = '2026-11-27T04:00:00+00:00'
        feed = {'group': 'india', 'status': 'checked'}
        html = {'group': 'india', 'status': 'checked'}
        primary = {'url': url, 'publishedAt': stamp, 'primarySha256': 'a' * 64, 'index': sources.PIB_INDEX}
        secondary = {'url': variant, 'publishedAt': stamp, 'feed': 'https://pib.gov.in/rss'}
        with mock.patch.object(sources, 'rbi_feed_directory', return_value={}), \
             mock.patch.object(sources, 'discover_official_index', side_effect=[(html, [primary]), ({}, [])]), \
             mock.patch.object(sources, 'discover', return_value=(feed, [secondary])):
            result = sources.main({'operation': 'discover', 'window': {}, 'feeds': [{'url': 'https://pib.gov.in/rss'}]})
        self.assertEqual(len(result['candidates']), 1)
        self.assertEqual(result['candidates'][0]['url'], url)
        self.assertEqual(len(result['candidates'][0]['discoveredVia']), 2)
        page = sources.parse_html(
            b'<meta property="article:published_time" content="2026-11-27T06:00:00Z">'
            b'<p>Posted On: 27 NOV 2026 9:30AM</p>', 'utf-8', 'text/html')
        with self.assertRaisesRegex(ValueError, 'conflicting'):
            sources.primary_timestamp(page, 'pib')


if __name__ == '__main__':
    main()
