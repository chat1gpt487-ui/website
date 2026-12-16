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
      "See you again! Ha, I know it's not really a goodbye, just a see you later. 😅",
      '"Namma ooru" will miss you! ❤️',
    ],
  },
  {
    greeting: 'Achaaa Sir ji,',
    paragraphs: [
      "I'm gonna miss your early morning good-morning texts. Of course, the time zone will change now. I might still wake up at 6 for a few days. 😂 I think my mind will need some time to understand that I won't be getting those notifications around 5–6 AM anymore. But honestly, I was happy, you know?",
      "And if you think you were disturbing my sleep, nah! I told you that you could disturb me, didn't I? If this is what you call disturbing, I'd happily let you disturb me. 😂❤️",
      `And ha, I'm sorry. It's my fault that I couldn't meet you this time, so I'll wait for the next time. I don't know what will happen until then, but still… I know I'll say "I can't wait anymore" about many things, but honestly, I don't really have any other option in life than to wait. I'm just a little tired, that's all. But it's okay. ❤️`,
      'Have a safe journey!',
    ],
    signature: '', // e.g. 'Yours, Name' (leave '' to show a blank signature line)
  },
]

export const drawingsPage = {
  title: 'A few drawings',
  text: "And ha, I have a few drawings for you too. I was hoping to give them to you in person, but well… if I get a chance next time, I'll give them to you. After all, they're not mine to keep. 😊❤️",
}

// 🖼️ Put your images in /public/drawings/ and list them here.
// If a file is missing, a soft placeholder sketch is shown instead.
export const drawings = [
  { file: 'drawing-1.jpg', caption: 'the first one', tilt: -2.5, tape: 'top' },
  { file: 'drawing-2.jpg', caption: 'drawn at 2 am', tilt: 2, tape: 'corners' },
  { file: 'drawing-3.jpg', caption: 'for you', tilt: -1.2, tape: 'corners' },
  { file: 'drawing-4.jpg', caption: 'not mine to keep', tilt: 2.8, tape: 'top' },
]

export const ending = {
  text: 'Until we meet again...',
}
