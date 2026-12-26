#!/bin/bash
# Generates all podcast episode audio via TTS
cd /home/z/my-project || exit 1
mkdir -p public/audio

gen() {
  local name="$1" voice="$2" speed="$3" text="$4"
  if [ -s "public/audio/$name.wav" ]; then echo "SKIP $name"; return; fi
  for i in 1 2 3; do
    if z-ai tts -i "$text" -o "public/audio/$name.wav" --format wav --voice "$voice" --speed "$speed" >/dev/null 2>&1 && [ -s "public/audio/$name.wav" ]; then
      echo "OK $name"; return
    fi
    echo "RETRY($i) $name"; sleep 2
  done
  echo "FAIL $name"
}

gen morning-calm tongtong 0.9 "Welcome to A Calm Morning Start. Take a moment to settle in, wherever you are. Let your shoulders soften, and let your hands rest. This morning is a fresh page, and you get to decide how it feels. Take a slow breath in through your nose, and let it out gently through your mouth. Notice the cool air arriving, and the warm air leaving. Again, at your own pace. Breathe in, and out. With each breath, imagine sunlight slowly filling the room, warming your face, your chest, your hands. Today does not need to be perfect. You only need to take the next small step. Choose one kind thing for yourself this morning, a glass of water, a stretch, a moment of quiet. Carry that calm with you. You are ready. Have a gentle day."

gen unwinding-anxiety tongtong 0.85 "Welcome to Unwinding Anxiety. If your mind is racing, you are in the right place. Anxiety is your body trying to protect you. Here, you can let it rest. Sit back and feel the ground supporting you. Breathe in slowly for four counts. One, two, three, four. Hold softly. And release for six, letting your jaw unclench and your shoulders drop. Now, bring your attention to your feet. Notice them grounded, still, held. Anxiety lives in the future. Your feet live in the present. With every exhale, imagine a tight knot in your chest loosening, thread by thread. There is nothing to solve right now. There is only this breath. If a worried thought appears, imagine it written on a leaf, floating down a stream, drifting away. You are safe in this moment. Return to your day slowly, knowing calm is always one breath away."

gen stage-confidence jam 0.95 "Welcome to Confident Before the Stage. Whether it is a meeting, a toast, or a big presentation, let us prepare your mind and body. First, stand tall. Roll your shoulders back and lift your chin slightly. Your posture tells your brain, I have got this. Now breathe in for four, and out for six. Slow exhales calm the nervous system faster than anything else. Next, picture the room. See yourself walking in, greeting people, smiling. Watch yourself speak clearly, pausing when you need to. Notice, the audience is not judging you. They are hoping you do well. Everyone wants you to succeed. Now say quietly to yourself: I am prepared. I am allowed to take my time. My voice deserves to be heard. One more breath in, and out. Nervousness and excitement feel the same in the body. Call it excitement. Walk in there and shine."

gen deep-sleep tongtong 0.75 "Welcome to Deep Sleep Wind-Down. The day is finished, and it is time to set it down. Lie back and close your eyes. Breathe in gently, and out even slower. Feel the bed holding you, exactly as you are. No tasks remain. No messages need answers. Starting at your toes, imagine soft warmth moving up your body. Your feet relax. Your legs grow heavy. Your hips, your belly, your chest, all soft. Your hands are warm and still. Your jaw loosens. The space between your eyebrows smooths. If thoughts arrive, let them pass like slow clouds in a night sky. There is nowhere to be but here. With each breath you sink a little deeper. The night is kind. Sleep is coming, softly, like a tide. Let it carry you. Goodnight."

gen kids-balloon chuichui 0.95 "Hi, friend! Welcome to the Balloon Breathing Adventure! Sit up tall like a proud superhero. Now imagine holding a big, colorful balloon in your hands. What color is yours? Pink? Green? Sparkly rainbow? Great choice! Here we go. Take a big, slow breath in, and watch your balloon grow bigger, and bigger. Now hold it, one, two, three. And breathe out slowly, shhhhh, as your balloon floats down, smaller, and smaller. Wow, beautiful! Let us do it again. Breathe in, your balloon fills up like the moon. Hold it gently, and out, shhhhh, it drifts away like a little cloud. One last time! Big breath in, hold, and slowly let it go. You did it! Your balloon buddy says thank you. Whenever your tummy feels fluttery, visit your balloon. It is always waiting for you. You are a breathing superstar!"

gen kids-lion chuichui 0.95 "Once upon a time, in a sunny savanna, there lived a little lion cub named Leo. Leo loved to play, but there was one problem. Leo was scared to roar. Whenever the other lions roared at the watering hole, Leo hid behind a big rock. One day, his friend Zara the zebra said, Leo, the savanna sounds too quiet without your voice! Leo's tummy felt fluttery. But he remembered what his grandma always said. Brave is not about not feeling scared. Brave is doing it anyway, one little step at a time. So Leo took a deep breath, just like a balloon. In, and out. He stood tall on a little hill. He thought about his friend Zara, cheering for him. And out came a small roar. Rawr! Then a bigger one. Rawr, rawr! The savanna cheered! Leo smiled so big his cheeks hurt. And from that day on, whenever Leo felt scared, he took one balloon breath, stood tall, and let his voice be heard. The end."

gen kids-stars chuichui 0.8 "Snuggle in, little star. It is time for Counting Sleepy Stars. Close your eyes and take a slow, cozy breath. Imagine you are lying on a soft cloud, floating gently in the night sky. Above you, tiny stars twinkle like sleepy fireflies. Let us count them, ever so slowly. One little star, breathing in. Two little stars, breathing out. Three little stars, your arms feel heavy. Four little stars, your legs feel cozy. Five little stars, your whole body is sinking into the softest cloud. Each star whispers, you are safe, you are loved, you can rest now. The moon hums a quiet lullaby. The cloud rocks you gently, like a boat on calm water. Five, four, three, two, one. Sweet dreams, little star. See you in the morning."

echo "AUDIO DONE"
