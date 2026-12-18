// ✏️ EDIT EVERYTHING YOU WANT TO CHANGE HERE.
// Each string in `paragraphs` is one paragraph. Text is shown exactly as written.

export const intro = {
  note: 'A little something for you...',
  button: 'Open your letter',
}

export const pages = [
  {
    greeting: 'Achaaa Sir ji,',
    paragraphs: [
      "See you again! Ha, I know it's not a goodbye, just a see you later. 😅",
      '"Nim ooru...🤔 alla Namma ooru" will miss you! 😅',
    ],
  },
  {
    greeting: 'Achaaa Sir ji,',
    paragraphs: [
      "Still i'm gonna miss your early morning good-morning texts. Of course, the time zone will change now. I might still wake up at 6 for a few days. 😂 I think my mind will need some time to understand that I won't be getting those notifications around 5–6 AM anymore. But honestly, I was happy.",
      "And if you think you were disturbing my sleep, nah! I told you that you could disturb me, didn't I? I'll make up for all the lost sleep anyway. 😂",
      "And ha, I'm sorry. It's my fault that I couldn't meet you this time. I should have asked you earlier.",
      "Maybe you felt like you were the one asking about meeting every time, and you might have misunderstood that I wasn't interested. But that's not true at all. I had already told you my personal reasons for wanting to visit the temple first, and I didn't want to change that. I was actually excited and patiently waiting for you to tell me when you'd be free.",
      "I know you were tired too and had other plans, and I understand that. So, I'll wait for the next time. I don't know what will happen until then, but still...",
      `I know I keep saying, "I can't wait anymore" about so many things, but honestly, I don't think I have any other option in life except to wait. I'm just a little tired of waiting 🙂. Things don't seem to come easily to me 🖤.`,
      "So, let's leave it to time and see when we get to meet. If it happens, it happens. If not, maybe it just wasn't meant to happen. That's all. But I do think we'll meet someday. 🤞",
      "But it's okay. ❤️",
      'Have a safe journey!',
    ],
    signature: 'Sushravya', // e.g. 'Yours, Name' (leave '' to show a blank signature line)
  },
]

export const drawingsPage = {
  title: 'And these drawings…',
  text: "You know, most of my drawings have no faces. 😅",

    "Sometimes, they begin with a random thought, an imagination, a feeling, or maybe something I've been wishing for. I don't always have a particular reason for drawing something. Sometimes I just see a picture somewhere, feel like trying it myself, and end up drawing it.",

    "Most of my drawings have meanings that only I know. Some are drawn for someone else, either because they asked me to or because I wanted to give them something. And once I decide that a drawing is for someone, I don't really consider it mine anymore. It's theirs. 😊",

    "I guess that's how my little world of drawings works. Some come from my thoughts, some from my feelings, and some are simply random attempts at trying something new.",

    "And well… this time, I thought I'd try something a little different. 😅❤️",
  
    "I was hoping to give them to you in person, but well… if I get a chance next time, I'll give them to you. For now, here's the digital version. After all, they're not mine to keep. 😊❤️",
}


export const afterDrawingsPage = {
  //title: 'A little glimpse into my world…',
  paragraphs: [
    "Maybe I'm doing a little too much, but I wanted to. Still, I don't want to overthink it. Ha! I always tell myself to think less, but somehow I end up overthinking anyway. 😜",

    "Actually, I just felt like doing this, and I didn't want to postpone it. I thought, what if I keep postponing it and later lose the excitement or just don't feel like doing it? So, I decided to just go with it instead of overthinking. 😅",

    "Things do matter to me, and they hurt me more than I'd like them to, but that's just how I am. I guess I've chosen to be this way, even though I know it's not always easy 🙂.",

    "I'm not really trying to change this part of me. I'll just try to hold on to this version of myself for as long as I can. Maybe that's just one of the things that makes me who I am. ❤️",

    "Oh, and maybe this is a little off-topic… sorry, sorry! 😅 Anyway, what do I say now? 🤔 Neeve heli, yen samachara? What's going on in your little world? 😅",

    "Well, I think I'll stop here for now. Let's continue the rest of our conversations on WhatsApp."
  ],
  closing: "To be continued… because I always have more to say. 😜",
  signature: "Until the next little note…\nSigning off, Me. ❤️"
}


// 🖼️ Put your images in /public/drawings/ and list them here.
// If a file is missing, a soft placeholder sketch is shown instead.
export const drawings = [
  { file: 'drawing-1.jpg', caption: 'A little bit of everything..', tilt: -2.5, tape: 'top' },
  { file: 'drawing-2.jpg', caption: 'When imagination takes over..', tilt: 2, tape: 'corners' },
  { file: 'drawing-3.jpg', caption: 'From my thoughts..', tilt: -1.2, tape: 'corners' },
]

export const portraitPage = {
  paragraphs: [
    "Remember I said I couldn't draw you? Well 😅",

    "So, here's a little something I made for you. ❤️"
  ],

   // Shown as normal text (not as the name/title label)
   name: "I said I couldn't draw you, and I wasn't lying! 😂 But I can make something this way. 😅",
  textAt: 0.9, // show when drawing is 90% done (use 1 for the exact end)
  seconds: 30,
  //name: 'ARJUN',
  //seconds: 30, // how long the drawing takes (smaller = faster)
}
export const ending = {
  text: 'Until next time! 👋😊',
}

export const stickers = [
  { file: 'sticker-1.webp', tilt: -8 },
  { file: 'sticker-3.webp', tilt: -4 },
  { file: 'sticker-2.webp', tilt: 5 },
  { file: 'sticker-4.webp', tilt: 7 },
]
