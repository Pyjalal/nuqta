# Pickthall wording check (24 December 2026)

The AlQuran Cloud edition en.pickthall, and the copies at quran.com and fawazahmed0/quran-api, replace “God” with “Allah” even where Pickthall wrote of a god, for example “There is no Allah save Him” for “There is no God save Him”.

Method: all 2,917 uses of “Allah” in that edition were compared, with their neighbouring words, against the text layer of four scanned printings on the Internet Archive: dli.csl.3756 (1930), in.ernet.dli.2015.216140 (1930), in.ernet.dli.2015.283503 (1930) and in.ernet.dli.2015.217757 (1948). Wikisource’s transcription of the 1930 edition agrees for 2:163.

Result: 82 places in 70 verses read “God” in print. `app/src/content/pickthall.mjs` restores exactly those and nothing else; the Arabic is untouched. It is applied in the reader, the lesson cards and the source search.

Verses: 2:66, 2:133, 2:158, 2:163, 2:177, 3:6, 3:18, 3:62, 4:87, 4:171, 5:73, 6:19, 6:46, 6:102, 6:106, 7:59, 7:65, 7:73, 7:85, 7:158, 9:31, 9:129, 10:90, 11:14, 11:50, 11:61, 11:84, 13:30, 14:52, 16:2, 16:22, 16:51, 18:14, 18:110, 19:18, 20:8, 20:14, 20:98, 21:5, 21:25, 21:87, 21:108, 23:23, 23:32, 23:116, 27:26, 27:60, 27:61, 27:62, 27:63, 27:64, 28:70, 28:88, 29:46, 35:3, 37:35, 38:5, 38:65, 39:6, 40:3, 40:62, 40:65, 41:6, 43:84, 44:8, 47:19, 59:22, 59:23, 64:13, 73:9.

Not changed: at 2:255 and 3:2 the digital copy has “no deity” or “no god”, which keeps the meaning. Other small differences between the digital copy and print were not looked for.
