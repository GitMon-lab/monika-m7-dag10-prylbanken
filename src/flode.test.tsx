// Dag 10 · Flödestester: vi testar som en användare, hela vägen. Inga detaljer om hur koden är uppbyggd.
// UPPGIFT (eftermiddagen): skriv testerna själva. Börja med it.todo-raderna nedan, ett i taget.
//
//Hjälp: renderApp("/") startar appen på en adress. mockaFetchOk(prylar) låtsas-hämtar. userEvent.setup() klickar och skriver.
// Titta på src/App.test.tsx och src/pages/*.test.tsx för exempel. Facit har färdiga flöden i src/flode.test.tsx.

/*

describe("Flöde: låna en pryl från början till slut", () => {
  it.todo("sök fram Borrmaskin, öppna detaljsidan, låna, ändra till 3 dagar, skicka förfrågan och se kvittot");
  it.todo("efter kvittot är Mina lån tom");
});

describe("Flöde: lägg ut en egen pryl och låna den", () => {
  it.todo("tomt formulär ger fel, rätt formulär ger tack och prylen syns på startsidan");
});

describe("Flöde: något går fel", () => {
  it.todo("felmeddelande vid 500 och Försök igen laddar prylarna");
  it.todo("okänd adress ger Sidan finns inte med länk hem");
});

describe("Flöde: favoriter och filter", () => {
  it.todo("favorit, Bara lediga (6 av 8) och Rensa filter (8 av 8)");
});
*/

import { prylar } from './data/prylar.ts'

import { describe, it, expect, afterEach, vi } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderApp } from './test/renderApp.tsx'
import { mockaFetchOk, mockaFetchFel } from './test/hjalp.ts' // från test.hjalp
//inns med i App.test.tsx och behövs eftersom vi anropar mockaFetchOk / mockaFetchFel i testerna.
afterEach(() => {
    vi.unstubAllGlobals()
})

//describe Skapar en mapp/rubrik för att samla ihop tester som hör till samma flöd
describe('Flöde: låna en pryl från början till slut', () => {
    it('sök fram Borrmaskin, öppna detaljsidan, låna, ändra till 3 dagar, skicka förfrågan och se kvittot', async () => {
        //it() Startar själva testet och ger det ett namn som förklarar vad vi ska göra. async betyder att vi kommer att använda await (vänta) inne i testet.

        const user = userEvent.setup()
        //skapar en "låtsasanvändare" (user) som kan klicka med musen och skriva på tangentbordet.
        mockaFetchOk(prylar)
        //Låtsas att servern svarar som den ska och skickar tillbaka listan med prylar.
        renderApp('/')
        //Startar hela appen i minnet på startsidan

        await user.type(await screen.findByLabelText('Sök'), 'Borrmaskin')
        await user.click(screen.getByRole('link', { name: 'Borrmaskin' }))

        //Väntar på att den nya sidan laddas och kollar att det nu finns en <h2>-rubrik (level: 2) med texten "Borrmaskin".

        // Vad man förväntar sig se på skärmen
        //Väntar på att den nya sidan laddas och kollar att det nu finns en <h2>-rubrik (level: 2) med texten "Borrmaskin".
        expect(
            await screen.findByRole('heading', { level: 2, name: 'Borrmaskin' })
        ).toBeInTheDocument()

        await user.click(screen.getByRole('button', { name: 'Låna' }))

        const flerDagar = screen.getByRole('button', {
            name: 'Fler dagar: Borrmaskin'
        })
        await user.click(flerDagar)
        //Klickar på + en gång (nu blir det 2 dagar).
        await user.click(flerDagar)
        expect(screen.getByText('3 dagar')).toBeInTheDocument()

        await user.click(
            screen.getByRole('button', { name: 'Skicka förfrågan' })
        )

        expect(
            await screen.findByRole('heading', {
                level: 2,
                name: 'Förfrågan skickad'
            })
        ).toBeInTheDocument()
        expect(screen.getByRole('status')).toHaveTextContent(
            'Tack! Dina grannar får din förfrågan.'
        )
        expect(
            screen.getByText('Borrmaskin: 3 dagar, 120 kr')
        ).toBeInTheDocument()
        expect(screen.getByText('Totalt: 120 kr')).toBeInTheDocument()
    })
    it('efter kvittot är Mina lån tom', async () => {
        const user = userEvent.setup()
        mockaFetchOk(prylar)
        renderApp('/')

        await user.click(
            (await screen.findAllByRole('button', { name: 'Låna' }))[0]
        )
        await user.click(
            screen.getByRole('button', { name: 'Skicka förfrågan' })
        )

        await user.click(
            await screen.findByRole('link', { name: 'Låna något mer' })
        )
        expect(
            await screen.findByText('Du har inte lånat något än.')
        ).toBeInTheDocument()
    })
})

describe('Flöde: lägg ut en egen pryl och låna den', () => {
    it('tomt formulär ger fel, rätt formulär ger tack och prylen syns på startsidan', async () => {
        const user = userEvent.setup()
        mockaFetchOk(prylar)
        renderApp('/ny')

        await screen.findByLabelText('Namn på prylen')
        await user.click(screen.getByRole('button', { name: 'Lägg ut prylen' }))

        expect(screen.getByText('Skriv vad prylen heter.')).toBeInTheDocument()
        expect(screen.getByText('Välj en kategori.')).toBeInTheDocument()
        expect(screen.getByText('Ange ett pris per dag.')).toBeInTheDocument()
        expect(screen.getByText('Skriv ditt namn.')).toBeInTheDocument()

        await user.type(screen.getByLabelText('Namn på prylen'), 'Skruvdragare')
        await user.selectOptions(screen.getByLabelText('Kategori'), 'Verktyg')
        await user.type(screen.getByLabelText('Pris per dag (kr)'), '35')
        await user.type(screen.getByLabelText('Ditt namn'), 'Maja')
        await user.click(screen.getByRole('button', { name: 'Lägg ut prylen' }))

        expect(screen.getByRole('status')).toBeInTheDocument()

        await user.click(screen.getByRole('link', { name: 'Start' }))
        expect(
            await screen.findByRole('link', { name: 'Skruvdragare' })
        ).toBeInTheDocument()
        expect(screen.getByText('Visar 9 av 9 prylar')).toBeInTheDocument()
    })
})

describe('Flöde: något går fel', () => {
    it('felmeddelande vid 500 och Försök igen laddar prylarna', async () => {
        const user = userEvent.setup()
        mockaFetchFel(500)
        renderApp('/')

        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Kunde inte hämta prylar (500)'
        )

        mockaFetchOk(prylar)
        await user.click(screen.getByRole('button', { name: 'Försök igen' }))

        expect(await screen.findAllByRole('article')).toHaveLength(
            prylar.length
        )
    })

    it('okänd adress ger Sidan finns inte med länk hem', async () => {
        mockaFetchOk(prylar)
        renderApp('/finns-inte')

        expect(
            await screen.findByRole('heading', {
                level: 2,
                name: 'Sidan finns inte'
            })
        ).toBeInTheDocument()
        expect(
            screen.getByRole('link', { name: 'Gå till startsidan' })
        ).toBeInTheDocument()
    })
})

describe('Flöde: favoriter och filter', () => {
    it('favorit, Bara lediga (6 av 8) och Rensa filter (8 av 8)', async () => {
        const user = userEvent.setup()
        mockaFetchOk(prylar)
        renderApp('/')

        await user.click(
            await screen.findByRole('button', { name: 'Favorit: Borrmaskin' })
        )
        expect(screen.getByText('Favoriter: 1')).toBeInTheDocument()

        await user.click(screen.getByLabelText('Bara lediga'))
        expect(screen.getByText('Visar 6 av 8 prylar')).toBeInTheDocument()

        await user.click(screen.getByRole('button', { name: 'Rensa filter' }))
        expect(screen.getByText('Visar 8 av 8 prylar')).toBeInTheDocument()
    })
})
