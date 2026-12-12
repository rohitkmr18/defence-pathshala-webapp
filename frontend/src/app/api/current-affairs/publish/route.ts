import { NextResponse } from "next/server";
import { checkIsAdmin, hasSameOrigin } from "@/lib/admin";

function parseCarousel(value: unknown, storageOrigin: string) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const { date, title, summary, slides } = value as Record<string, unknown>;
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      typeof title !== "string" || !title.trim() || typeof summary !== "string" ||
      !Array.isArray(slides) || !slides.length || slides.length > 50) return null;

  const day = new Date(date);
  if (!Number.isFinite(day.getTime()) || day.toISOString().slice(0, 10) !== date) return null;

  const rows = [];
  for (const [index, input] of slides.entries()) {
    const slide: unknown = input;
    if (!slide || typeof slide !== "object" || !("slideNumber" in slide) || !("imageUrl" in slide) ||
        slide.slideNumber !== index + 1 || typeof slide.imageUrl !== "string") return null;
    const url = URL.parse(slide.imageUrl);
    const key = `/storage/v1/object/public/current-affairs/${date}/slide-${index + 1}.`;
    if (!url || url.origin !== storageOrigin || url.username || url.password || url.search || url.hash ||
        !url.pathname.startsWith(key) || !/^[a-z0-9]+$/.test(url.pathname.slice(key.length))) return null;
    rows.push({ slide_number: slide.slideNumber, image_url: url.href });
  }

  return { date, title, summary, rows };
}

export async function POST(request: Request) {
  if (!hasSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }
  const access = await checkIsAdmin();
  if (!access.isAdmin) {
    return NextResponse.json({ error: "Admin authorization required" }, { status: access.user ? 403 : 401 });
  }
  const projectUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const storageOrigin = projectUrl && URL.parse(projectUrl)?.origin;
  if (!storageOrigin) {
    return NextResponse.json({ error: "Carousel storage is not configured" }, { status: 503 });
  }
  const carousel = parseCarousel(await request.json().catch(() => null), storageOrigin);
  if (!carousel) return NextResponse.json({ error: "Invalid carousel" }, { status: 400 });

  const { date, title, summary, rows } = carousel;
  const { supabase } = access;
  const { data: post, error: postError } = await supabase
    .from("current_affairs_posts")
    .insert({
      date, title, slug: date, summary, total_stories: 1,
      total_slides: rows.length, published: false,
    })
    .select("id")
    .single();

  if (postError || !post) {
    return NextResponse.json({ error: "Could not create carousel draft" }, {
      status: postError?.code === "23505" ? 409 : 502,
    });
  }

  const discardDraft = async () => {
    const { error } = await supabase.from("current_affairs_posts")
      .delete().eq("id", post.id).eq("published", false);
    if (error) console.error("current_affairs_carousel_draft", { actorId: access.user.id, postId: post.id });
  };

  const { data: story, error: storyError } = await supabase.from("current_affairs_stories")
    .insert({ post_id: post.id, story_number: 1, headline: title, summary }).select("id").single();
  if (storyError || !story) {
    await discardDraft();
    return NextResponse.json({ error: "Could not save carousel story" }, { status: 502 });
  }

  const { error: slideError } = await supabase.from("current_affairs_slides")
    .insert(rows.map((slide) => ({ story_id: story.id, ...slide })));
  if (slideError) {
    await discardDraft();
    return NextResponse.json({ error: "Could not save carousel slides" }, { status: 502 });
  }

  const { data: published, error: publishError } = await supabase.from("current_affairs_posts")
    .update({ published: true }).eq("id", post.id).eq("published", false).select("id").maybeSingle();
  if (publishError || !published) {
    console.error("current_affairs_carousel_publish_unconfirmed", { actorId: access.user.id, postId: post.id });
    return NextResponse.json({ error: "Could not confirm publication of the carousel draft" }, { status: 502 });
  }
  console.info("current_affairs_carousel_publication", { actorId: access.user.id, postId: published.id });
  return NextResponse.json({ success: true, postId: published.id });
}
