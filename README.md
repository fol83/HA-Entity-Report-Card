# HA Entity Report Card

Deutsch, [English](#english)

**Zeigt Berichte der App [HA Entity Report](https://github.com/fol83/HA-Entity-Report) direkt auf deinem Dashboard in Home Assistant.** Diagramme, Kennzahlen und Tabellen sehen aus wie in der App und übernehmen Farben und Schrift deines Designs.

> **Privates Hobbyprojekt (Vibecoding):** Der größte Teil dieser Karte stammt von einer KI. Es gibt keine Firma dahinter, keinen Kundendienst und keine Gewähr.

<img src="docs/karten.webp" alt="Zwei Berichte als Karten auf dem Dashboard, hell und dunkel" width="820">

<img src="docs/zuhause.webp" alt="Mein Zuhause als Karte: gezeichnetes Haus mit Kosten, Verbrauch und Balkendiagrammen" width="820">

Alle Bilder zeigen erfundene Daten.

## Das brauchst du

- Home Assistant OS oder eine überwachte Installation, ab Version 2025.1
- die App [HA Entity Report](https://github.com/fol83/HA-Entity-Report) ab Version 1.12

## Installieren

**Mit HACS**

1. HACS öffnen, oben rechts im Menü „Benutzerdefinierte Repositories“ wählen.
2. `https://github.com/fol83/HA-Entity-Report-Card` eintragen, als Typ „Dashboard“ wählen.
3. „HA Entity Report Card“ herunterladen und die Seite neu laden.

**Von Hand**

1. [`ha-entity-report-card.js`](ha-entity-report-card.js) in den Ordner `www` deiner Konfiguration legen.
2. Unter Einstellungen, Dashboards, Menü oben rechts, „Ressourcen“ die Adresse `/local/ha-entity-report-card.js` als JavaScript-Modul hinzufügen.

## Einrichten

Dashboard bearbeiten, Karte hinzufügen, „HA Entity Report“ wählen. Alles lässt sich per Klick einstellen.

| Einstellung | Name in YAML | Bedeutung |
|---|---|---|
| Bericht | `report` | Kennung des Berichts, wird beim Auswählen eingetragen |
| Zeitraum | `period` | `today`, `yesterday`, `last_7_days`, `last_30_days`, `last_365_days`, `this_month` (Standard), `last_month`, `this_year`, `last_year` |
| Zeitraum umschalten | `time_controls` | zeigt Monat, Jahr und frei wählbare Tage auf der Karte, Standard `false` |
| Nur diese Teile zeigen | `blocks` | Liste der Bausteine, ohne Angabe der ganze Bericht |
| Überschrift | `title`, `show_header` | eigener Text oder ganz ausblenden |
| Feste Höhe | `height` | in Pixel, sonst passt sich die Karte dem Inhalt an |
| Neu laden | `refresh` | in Minuten, Standard 15, `0` schaltet es ab |
| App | `app` | Kennung der App, nur nötig, wenn die Karte sie nicht selbst findet |

```yaml
type: custom:ha-entity-report-card
report: std-strom
period: this_year
time_controls: true
```

**Dein Haus aufs Dashboard:** Wähl beim Hinzufügen die Karte „HA Entity Report: Mein Zuhause“. Sie zeigt dein gezeichnetes Haus mit Zahlen und Diagrammen, sobald du in der App (ab Version 1.23) die Fragen unter „Mein Zuhause“ beantwortet hast. Mit `blocks` wählst du Teile aus: `haus`, `werte`, `zahlen`, `anteile`, `monate`, `solar`.

```yaml
type: custom:ha-entity-report-home-card
period: this_year
blocks: [haus, werte, monate]
```

## Für andere Benutzer freigeben

Administratoren sehen alle Berichte. Für andere Benutzer, zum Beispiel ein Tablet an der Wand, gibst du Berichte in der App unter „Berichte, Entity Report Card“ einzeln frei. Sie können nur ansehen, nichts ändern.

## Wenn etwas hakt

| Meldung | Das hilft |
|---|---|
| App wurde nicht gefunden | App installieren und starten. Bei ungewöhnlicher Kennung `app` eintragen. |
| App ist zu alt | App auf Version 1.12 oder neuer aktualisieren. |
| Das Haus erscheint nicht | In der App die Fragen unter „Mein Zuhause“ beantworten, die App braucht Version 1.23 oder neuer. |
| Nicht freigegeben | Als Administrator in der App unter „Berichte, Entity Report Card“ freigeben. |
| Karte fehlt in der Auswahl | Seite neu laden, bei der Companion-App den Frontend-Cache leeren. |

## Lizenz

[GNU AGPL-3.0](LICENSE). Die Karte enthält keinen fremden Programmcode. Home Assistant ist eine Marke der Open Home Foundation, es besteht keine Verbindung. Fehler und Ideen gern als Issue, Sicherheitslücken bitte [vertraulich](SECURITY.md).

<a name="english"></a>
## English

**Shows reports of the app [HA Entity Report](https://github.com/fol83/HA-Entity-Report) directly on your Home Assistant dashboard.** Charts, key figures and tables look like in the app and use the colours and font of your theme.

> **Private hobby project (vibe coding):** most of this card was written by an AI. There is no company behind it, no support and no warranty.

**You need** Home Assistant OS or a supervised installation (2025.1 or later) and the app [HA Entity Report](https://github.com/fol83/HA-Entity-Report) 1.12 or later.

**Install with HACS:** open HACS, choose “Custom repositories” in the menu, enter `https://github.com/fol83/HA-Entity-Report-Card` with the type “Dashboard”, download the card and reload the page. **By hand:** put `ha-entity-report-card.js` into the `www` folder and add `/local/ha-entity-report-card.js` as a JavaScript module under Settings, Dashboards, Resources.

**Set up:** edit your dashboard, add the card “HA Entity Report” and choose report and period. The table above lists all options for YAML.

**Your house on the dashboard:** add the card “HA Entity Report: My home” (`custom:ha-entity-report-home-card`, app version 1.23 or later) to show your drawn house with figures and charts. It appears once you have answered the questions under “My home” in the app. Use `blocks` to pick parts: `haus` (house), `werte` (consumption), `zahlen` (key figures), `anteile` (ring), `monate` (bars), `solar`.

**Other users:** administrators see all reports. Release reports for everyone else in the app under “Reports, Entity Report Card”. They can only view them.

Licensed under the [GNU AGPL-3.0](LICENSE). The card contains no third-party code. Home Assistant is a trademark of the Open Home Foundation, there is no affiliation. Please report security issues [privately](SECURITY.md).
