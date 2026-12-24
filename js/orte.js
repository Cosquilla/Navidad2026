// Orte und kleine Szenen des Abends. Die Uhrzeiten sind jeweils Ortszeit.

export const VON = Date.UTC(2026, 11, 24, 11);           // 24. Dezember, 12 Uhr in Deutschland, 6 Uhr in Peru
export const BIS = VON + 24 * 3600000;
export const MITTERNACHT_DE = Date.UTC(2026, 11, 24, 23);
export const MITTERNACHT_PE = Date.UTC(2026, 11, 25, 5);

export const ZONE = { de: 'Europe/Berlin', pe: 'America/Lima' };

export const ORTE = {
  de: [
    ['Berlin', 52.52, 13.41], ['Bremen', 53.08, 8.8], ['Dresden', 51.05, 13.74], ['Frankfurt', 50.11, 8.68], ['Hamburg', 53.55, 9.99], ['Hannover', 52.37, 9.73],
    ['Köln', 50.94, 6.96], ['Leipzig', 51.34, 12.37], ['München', 48.14, 11.58], ['Nürnberg', 49.45, 11.08], ['Rostock', 54.09, 12.14], ['Stuttgart', 48.78, 9.18],
  ],
  pe: [
    ['Arequipa', -16.4, -71.54], ['Ayacucho', -13.16, -74.22], ['Cajamarca', -7.16, -78.51], ['Chiclayo', -6.77, -79.84], ['Cusco', -13.53, -71.97], ['Huancayo', -12.07, -75.21], ['Huaraz', -9.53, -77.53],
    ['Iquitos', -3.75, -73.25], ['Lima', -12.05, -77.04], ['Piura', -5.19, -80.63], ['Puno', -15.84, -70.02], ['Tacna', -18.01, -70.25], ['Trujillo', -8.11, -79.03],
  ],
};

// [Stunde seit 24.12., 0 Uhr Ortszeit, Deutsch, Spanisch]
// Kurz halten: jede Zeile soll am Handy in eine Zeile passen (höchstens etwa 36 Zeichen).
export const SZENEN = {
  de: [
    [0, 'Noch einmal schlafen.', 'Solo falta una noche.'],
    [8, 'Schnell noch Butter kaufen!', '¡Falta comprar la mantequilla!'],
    [12, 'Der Baum wird geschmückt.', 'Se adorna el árbol.'],
    [14.5, 'Kartoffelsalat: Naschen verboten!', 'Ensalada de papas: ¡prohibido picar!'],
    [16, 'Die Glocken läuten zur Christvesper.', 'Las campanas llaman a la iglesia.'],
    [18, 'Ein Glöckchen klingelt: Bescherung!', 'Suena una campanita: ¡los regalos!'],
    [19.5, 'Würstchen, Salat und Kerzenlicht.', 'Salchichas, ensalada y velas.'],
    [21.5, 'Überall liegt Geschenkpapier.', 'Papel de regalo por todas partes.'],
    [23, 'Christmette. Manche singen richtig.', 'Misa de medianoche. Algunos afinan.'],
    [24.5, 'Noch ein Plätzchen, dann ins Bett.', 'Una galletita más y a dormir.'],
    [26, 'Alle schlafen. Es schneit leise.', 'Todos duermen. Nieva en silencio.'],
    [30, 'Aufwachen! Mitternacht in Peru!', '¡Despierten! ¡Medianoche en Perú!'],
    [31, 'Der Mond sinkt im Westen.', 'La luna baja por el oeste.'],
    [32.5, 'Kaffee und Stollen im Schlafanzug.', 'Café y pan navideño en pijama.'],
    [34.5, 'Die Gans kommt in den Ofen.', 'El ganso entra al horno.'],
    [36, 'Frohe Weihnachten!', '¡Feliz Navidad!'],
  ],
  pe: [
    [0, 'Der letzte Abend vor dem Fest.', 'La última noche antes de la fiesta.'],
    [6, 'Es riecht schon nach Schokolade.', 'La cocina ya huele a chocolate.'],
    [8.5, 'Moos und Hirten für die Krippe.', 'Musgo y pastores para el nacimiento.'],
    [11.5, 'Der Truthahn kommt in den Ofen.', 'El pavo entra al horno.'],
    [14.5, 'Die Kinder fragen, wie lange noch.', 'Los niños preguntan cuánto falta.'],
    [17.75, 'Die Sonne sinkt in den Pazifik.', 'El sol se hunde en el Pacífico.'],
    [19.25, 'Der Mond geht über den Anden auf.', 'La luna sale sobre los Andes.'],
    [20.5, 'Heiße Schokolade und Panetón.', 'Chocolate caliente y panetón.'],
    [22, 'Misa de Gallo, die „Hahnenmesse“.', 'Todos a la Misa de Gallo.'],
    [23.5, 'Gleich. Alle zählen mit.', 'Ya casi. Todos cuentan.'],
    [24, 'Das Christkind liegt in der Krippe!', '¡El Niño llega al nacimiento!'],
    [24.75, 'Jetzt erst gibt es Truthahn.', 'Recién ahora se come el pavo.'],
    [26.5, 'Einer tanzt noch.', 'Alguien sigue bailando.'],
    [28, 'Still. Es riecht nach Feuerwerk.', 'Silencio. Aún huele a pólvora.'],
    [29.5, 'Die Sonne ist zurück. Feliz Navidad!', 'Vuelve el sol. ¡Feliz Navidad!'],
  ],
};
