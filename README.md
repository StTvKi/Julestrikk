# Julestrikk

En norsk strikkehjelper for telefon, nettbrett og PC. Åpne `index.html` i en nettleser. Du trenger ingen installasjon eller byggetrinn.

- Fordel felling og øking jevnt når du strikker rundt eller frem og tilbake. Kopier oppskriften eller følg den steg for steg.
- Regn ut antall masker og pinner fra mål og strikkefasthet.
- Finn antall hele nøster, vekt og hvor mye garn du får til overs.
- Tell omganger, angre og sett et mål. Telleren og målet lagres i nettleserfanen hvis nettleseren tillater det.

Alle beregningene skjer på enheten. Tallene sendes ikke til noen server og synkroniseres ikke mellom enheter.

## Publisering med GitHub Pages

1. Åpne GitHub Desktop, velg **File → Add Local Repository** og velg mappen `Julestrikk` som inneholder `index.html`.
2. Velg **Publish repository**. Bruk for eksempel navnet `Julestrikk`. Med GitHub Free må du fjerne avkrysningen for **Keep this code private** for å bruke Pages. Da blir kildekoden offentlig. Velg **Publish Repository**.
3. Åpne prosjektet på GitHub. Velg **Settings → Pages** og sett **Source** til **Deploy from a branch**.
4. Velg **main** og **/(root)**. Trykk **Save**.
5. Når publiseringen er ferdig, åpner du **Visit site** under **Settings → Pages**. Del denne adressen med dem som skal bruke programmet.

Hvis du heller vil laste opp via nettleseren, oppretter du et nytt prosjekt på GitHub og laster opp `index.html`, `style.css`, `art.js`, `math.js` og `app.js` i toppmappen. Følg deretter punkt 3–5.

[GitHub Desktop](https://docs.github.com/en/desktop/adding-and-cloning-repositories/adding-an-existing-project-to-github-using-github-desktop) · [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Testing

Kjør `node --test` med Node.js for å teste fordelingen av masker, innlesing av tall, strikkefasthet og garnmengde. Selve nettsiden trenger bare en nettleser med JavaScript.
