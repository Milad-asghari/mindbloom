#!/bin/bash
# Generates all cover art / hero / mascot images for MindBloom
cd /home/z/my-project || exit 1
mkdir -p public/art

gen() {
  local name="$1" size="$2" prompt="$3"
  if [ -s "public/art/$name.png" ]; then echo "SKIP $name"; return; fi
  for i in 1 2 3; do
    if z-ai image -p "$prompt" -o "public/art/$name.png" -s "$size" >/dev/null 2>&1 && [ -s "public/art/$name.png" ]; then
      echo "OK $name"; return
    fi
    echo "RETRY($i) $name"; sleep 2
  done
  echo "FAIL $name"
}

gen hero-calm 1344x768 "Serene wellness illustration, a person meditating peacefully on a rolling green hill with blooming flowers, soft sage green and warm cream color palette, gentle sunrise light, abstract soft shapes in the sky, minimalist flat illustration style, calm hopeful mood, high quality, no text"
gen cover-morning 1024x1024 "Podcast cover art, sunrise over a calm misty lake with a tiny wooden boat, soft teal and warm peach gradient sky, minimalist flat illustration, serene hopeful mood, high quality, no text"
gen cover-anxiety 1024x1024 "Podcast cover art, tangled scribbled lines slowly unwinding into one smooth flowing ribbon, sage green and soft cream palette, minimalist flat illustration, calming therapeutic mood, high quality, no text"
gen cover-confidence 1024x1024 "Podcast cover art, person standing confidently on a mountain top with arms open wide facing a golden sunrise, warm amber and teal palette, minimalist flat illustration, empowering mood, high quality, no text"
gen cover-sleep 1024x1024 "Podcast cover art, crescent moon and twinkling stars above soft rolling hills at night, deep teal and warm gold colors, dreamy cozy minimalist flat illustration, high quality, no text"
gen cover-kids-balloon 1024x1024 "Children book illustration of a cute happy bear holding a big colorful balloon, pastel sky with fluffy clouds, soft rounded shapes, joyful playful mood, storybook style, high quality, no text"
gen cover-kids-lion 1024x1024 "Children book illustration of a brave cute lion cub roaring happily on a small grassy hill, sunny savanna at golden hour, warm colors, storybook style, high quality, no text"
gen cover-kids-stars 1024x1024 "Children book illustration of a sleepy bunny counting twinkling stars while lying on a soft fluffy cloud, night sky with crescent moon, soft pastel colors, dreamy storybook style, high quality, no text"
gen mascot-buddy 1024x1024 "Cute friendly round bear mascot character with big kind eyes and a warm smile, waving hello, soft amber and cream colors, simple flat children app mascot design, centered composition, high quality, no text"

echo "IMAGES DONE"
