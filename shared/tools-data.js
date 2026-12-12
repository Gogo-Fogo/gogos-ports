// Tool data for tools.html. Media lives in assets/media/<id>/ like the ports'. Keep every claim true to
// the tool's own README and console tests.
window.TOOLS = [
  {
    id: "slothslot",
    title: "SlothSlot",
    kind: "HOME Menu patch",
    platform: "Luma3DS",
    year: 2026,
    accent: "#7fd19b",
    tile: "assets/art/slothslot/tile.webp",
    bottom: "jpg",
    projectUrl: null,
    status: "Working on my New 3DS XL",
    progress: "USA HOME Menu 11.17",
    intro: "Put a game card in while you’re on the HOME Menu and the game starts. No button press.",
    caption: "SlothSlot’s HOME Menu banner, rendered from the build’s own model, and the app’s touch screen",
    captionPlatform: "Rendered",
    facts: [
      ["Runs as", "A 616-byte patch inside the HOME Menu"],
      ["Background cost", "No extra process or module"],
      ["Install", "One CIA, then restart"],
      ["Turn off", "In the app, no restart"],
    ],
    requirements: [
      ["Console", "New 3DS or New 3DS XL. Tested on a New 3DS XL."],
      ["HOME Menu", "USA version 30720 (system 11.17). The installer refuses any other version."],
      ["Custom firmware", "Luma3DS with “Enable game patching” turned on."],
    ],
    install: [
      "Install SlothSlot.cia with FBI.",
      "Open SlothSlot from the HOME Menu. It checks your HOME Menu version and the Luma option.",
      "Press A to install, then restart the console.",
      "Insert a game card at the HOME Menu.",
    ],
    design: [
      ["HOME Menu’s own launch", "SlothSlot doesn’t simulate a button press. It calls the routine HOME runs when you press A on the card’s icon, after HOME’s own checks that the card is ready."],
      ["Waits like you would", "It starts the game 0.6 seconds after the card is recognised, the same pause as reaching over and pressing A. Holding buttons while you insert the card doesn’t block it."],
      ["Your choice wins", "Tap another app in that moment and that app opens instead. A card that was already in when the console turned on isn’t started."],
      ["Nothing running in the background", "Luma applies the patch to the HOME Menu at boot. There’s no extra system module. Until a card goes in, the patch only checks one flag per frame."],
      ["Careful installer", "The app writes the patch to a temporary file, verifies it, and only then puts it in place. It also removes my earlier input-module version, but only files it recognises."],
      ["Easy to undo", "Turn it off in the app and it takes effect at the next card insertion. Uninstall from the app, or hold SELECT at boot and turn off game patching in Luma."],
    ],
    tests: [
      ["Insert at the HOME Menu", "The game starts."],
      ["Card already in at boot", "Nothing starts, as intended."],
      ["Holding L, the Circle Pad and X while inserting", "The game still starts."],
      ["Tapping another app right after inserting", "That app opens instead."],
      ["Turned off in the app", "No launch, without restarting the console."],
    ],
    tools: ["Ghidra", "devkitARM and libctru", "makerom and bannertool", "pycgfx", "GodMode9", "Luma3DS", "New 3DS XL", "AI-assisted pipeline with Claude Code"],
    credits: [
      ["Luma3DS", "https://github.com/LumaTeam/Luma3DS", "Applies the patch to the HOME Menu at boot."],
      ["pycgfx", "https://github.com/skyfloogle/pycgfx", "skyfloogle’s glTF to CGFX converter, used for the spinning 3D banner."],
    ],
  },
];
