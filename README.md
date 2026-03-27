# 🧸 StoryTime Canvas Player

Un player video interactiv creat de la zero exclusiv cu **Vanilla JavaScript** și **HTML5 Canvas**, gândit ca o mini-platformă prietenoasă dedicată poveștilor pentru copii ("Cățelușul și osul său", "Leul cel fricos" etc.). 

Dincolo de tematica jucăușă, proiectul este o demonstrație tehnică complexă: renunță complet la controalele clasice ale browserului, interfața, redarea și efectele video fiind desenate și calculate matematic, cadru cu cadru, direct pe canvas.

## ✨ Funcționalități Cheie

* 🎨 **Interfață Custom pe Canvas:** Controalele (Play/Pause, bară de progres, volum) nu sunt elemente HTML obișnuite, ci sunt desenate grafic pe ecran în funcție de coordonatele mouse-ului.
* 📚 **Playlist Interactiv (Drag & Drop):** Poveștile din playlist pot fi reordonate intuitiv prin drag & drop. De asemenea, se pot încărca noi clipuri video locale.
* 📝 **Subtitrări Dinamice:** Textele poveștilor sunt extrase asincron din fișiere `.json` și randate perfect sincronizat peste videoclip.
* 🪄 **Efecte "Magice" în Timp Real:** Filtre video aplicate live (Alb-Negru, Culori Inversate) prin manipularea matricelor de pixeli RGB folosind `getImageData`.
* ⚙️ **Salvarea Preferințelor:** Volumul și ultimul clip vizionat sunt salvate automat în `localStorage` pentru o experiență continuă.
