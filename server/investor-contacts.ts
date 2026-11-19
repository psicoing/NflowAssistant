import type { Express } from "express";

// Kept server-side: this directory must not be included in the public client bundle.
export const investorEmails = [
  "bruno@ace53.es",
  "jorge.pardo@bolsasocial.fund",
  "mmartinez@ship2bventures.com",
  "mfibla@ship2bventures.com",
  "bvives@caixacapitalrisc.es",
  "pedro@easoventures.com",
  "info@fidescapital.es",
  "jcontreras@faradayvp.com",
  "jalarco@jme.vc",
  "info@growventurepartners.com",
  "merce.tell@encomenda.com",
  "bermejo@clave.capital",
  "hola@zubicapital.com",
  "ngoulet@adaravp.com",
  "contact@mundiventures.com",
  "info@alliron.vc",
  "eduardo.salvo@antaivb.com",
  "info@athos-cap.com",
  "raquel@draperb1.vc",
  "francisco.berlanga@bigsurventures.vc",
  "julecia@bullnetcapital.com",
  "jlh@gedcapital.com",
  "TIC@caixacapitalrisc.es",
  "ifonts@inveready.com",
  "ssanz@inveready.com",
  "info@kfund.vc",
  "v.trapa@swanlaab.com",
  "jrevuelta@swanlaab.com",
  "andres@theventure.city",
  "info@healthequity.es",
  "info@invivo.capital",
  "Josep.magdalena@nara.capital",
  "jsanfeliu@asabys.com",
  "ccampas@asabys.com",
  "jsantodomingo@nosocapital.eu",
  "jfernandez@altamarcapital.com",
  "ihiguero@altamarcapital.com",
  "mvendrell@altals.com",
  "jmesa@altals.com",
  "matthieu@adbio.partners",
  "dtormo@columbusvp.com",
  "cbalestra@columbusvp.com",
  "erodrigo@columbusvp.com",
  "bio@caixacapitalrisc.es",
  "asantos@crossroadbiotech.com",
  "ssecall@inveready.com",
  "jsalaverria@ysioscapital.com",
  "dealflow@nina.capital",
  "info@nina.capital",
  "contact@gohub.vc",
] as const;

export function registerInvestorContactRoutes(app: Express) {
  app.get("/api/admin/investors", (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    if (!req.session.isAdmin) {
      return res.status(401).json({ message: "No autorizado" });
    }
    const contacts = investorEmails.map((email, index) => ({ id: index + 1, email }));
    return res.json({ contacts, total: contacts.length });
  });
}
