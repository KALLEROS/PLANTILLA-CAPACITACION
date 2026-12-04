// Menú INVENTADO para la demostración: "Restaurante Demo", un restaurante casual ficticio.
// No es el menú de ningún restaurante real. Sirve para enseñar la app y como ejemplo del formato.
// Cada platillo: ing = ingredientes, comp = lo que sale con él, gar = garnitura, esc = escarcha,
// vaso = cristalería, prep = cómo se prepara, note = ojo. Vinos: wine, origin, grape, notes, copa.
// Listas de marcas: list: true (cervezas y licores).

window.MENU = {
  stages: [
    { n: 1, t: "Entradas y bebidas sin alcohol" },
    { n: 2, t: "Más entradas y aguas frescas" },
    { n: 3, t: "Ensaladas, sopas y cocteles clásicos" },
    { n: 4, t: "Tacos y cocteles de la casa" },
    { n: 5, t: "Pizzas, pastas y cervezas" },
    { n: 6, t: "Platos fuertes y mixología" },
    { n: 7, t: "Menú de niños y postres" },
    { n: 8, t: "Licores y destilados" },
    { n: 9, t: "Vinos" },
    { n: 10, t: "Operación: códigos y reglas" }
  ],

  items: [
    // ───────── ETAPA 1 ─────────
    // Los primeros cuatro muestran la ficha visual completa: img (foto), desc (descripción) y proc (pasos de montaje).
    // Las imágenes de la demo son ilustraciones de ejemplo; con un cliente real van fotos del emplatado correcto.
    { id: "guacamole", st: 1, cat: "Entradas", name: "Guacamole de Molcajete",
      img: "img/demo-guacamole.svg",
      desc: "Se prepara al momento y se sirve en el mismo molcajete. Es la entrada más pedida para compartir.",
      ing: ["aguacate hass (200 g)", "cebolla blanca picada", "jitomate en cubos", "chile serrano", "cilantro", "jugo de limón", "sal de grano", "queso cotija"],
      comp: ["totopos de maíz", "salsa de molcajete"],
      proc: ["Machaca el aguacate con la sal en el molcajete.", "Integra cebolla, jitomate, serrano y cilantro.", "Termina con limón y cotija encima.", "Sale con totopos en canasta y la salsa aparte."] },
    { id: "queso-fundido", st: 1, cat: "Entradas", name: "Queso Fundido con Chorizo",
      img: "img/demo-queso-fundido.svg",
      desc: "Llega burbujeando en cazuela caliente. Avisa al cliente que el plato quema.",
      ing: ["queso oaxaca y manchego (180 g)", "chorizo de la casa", "rajas poblanas", "cebolla asada"],
      comp: ["4 tortillas de harina", "salsa verde cruda"],
      proc: ["Base de chorizo y rajas en la cazuela.", "Cubre con la mezcla de quesos y gratina.", "Cebolla asada encima.", "Sale con tortillas en tortillero y la salsa aparte."] },
    { id: "alitas-tamarindo", st: 1, cat: "Entradas", name: "Alitas al Tamarindo",
      img: "img/demo-alitas-tamarindo.svg",
      desc: "Dulces y un poco picosas. Si el cliente no quiere picante, sugiere otra entrada.",
      ing: ["alitas de pollo (350 g)", "glaseado de tamarindo y chipotle", "ajonjolí tostado", "cebollín", "bastones de apio y zanahoria"],
      comp: ["aderezo de queso azul", "toallitas húmedas"] },
    { id: "ceviche-verde", st: 1, cat: "Entradas", name: "Ceviche Verde de Pescado",
      img: "img/demo-ceviche-verde.svg",
      desc: "Fresco y ácido. El pescado se cura en leche de tigre verde justo antes de salir.",
      ing: ["pescado blanco (150 g)", "leche de tigre verde", "pepino", "cebolla morada", "aguacate", "chile serrano", "cilantro"],
      comp: ["3 tostadas horneadas"] },
    { id: "chicharron-queso", st: 1, cat: "Entradas", name: "Chicharrón de Queso",
      ing: ["queso gouda dorado en plancha", "guacamole", "pico de gallo"],
      comp: ["4 tortillas de maíz"] },
    { id: "limonada-menta", st: 1, cat: "Bebidas", name: "Limonada de Menta",
      ing: ["limonada natural", "hojas de menta", "jarabe natural"], gar: "ramita de menta", vaso: "vaso highball" },
    { id: "naranjada-mineral", st: 1, cat: "Bebidas", name: "Naranjada Mineral",
      ing: ["jugo de naranja natural", "agua mineral", "jarabe natural"], gar: "media luna de naranja", vaso: "vaso highball" },
    { id: "te-durazno", st: 1, cat: "Bebidas", name: "Té Helado de Durazno",
      ing: ["té negro frío", "puré de durazno", "jugo de limón"], gar: "gajo de durazno", vaso: "vaso highball" },
    { id: "pepino-chia", st: 1, cat: "Bebidas", name: "Agua de Pepino con Chía",
      ing: ["pepino licuado", "jugo de limón", "chía hidratada", "jarabe natural"], gar: "rodaja de pepino", vaso: "jarra individual" },

    // ───────── ETAPA 2 ─────────
    { id: "tostadas-atun", st: 2, cat: "Entradas", name: "Tostadas de Atún Sellado",
      ing: ["atún sellado (120 g)", "mayonesa de chipotle", "aguacate", "cebolla frita", "salsa de soya con limón", "ajonjolí negro"],
      comp: ["2 tostadas", "salsa de soya con limón"] },
    { id: "empanadas", st: 2, cat: "Entradas", name: "Empanadas de Elote",
      ing: ["masa de maíz", "elote amarillo", "queso panela", "rajas poblanas", "crema"],
      comp: ["salsa roja tatemada"], note: "Salen 3 piezas por orden." },
    { id: "camarones-coco", st: 2, cat: "Entradas", name: "Camarones al Coco",
      ing: ["camarón 21/25 (6 pzas)", "coco rallado", "panko", "mermelada de mango con habanero"],
      comp: ["mermelada de mango con habanero"] },
    { id: "papas-trufa", st: 2, cat: "Entradas", name: "Papas Gajo con Trufa",
      ing: ["papa gajo (250 g)", "aceite de trufa", "queso parmesano", "perejil picado", "sal de grano"],
      comp: ["alioli de ajo"] },
    { id: "flautas", st: 2, cat: "Entradas", name: "Flautas de Pollo",
      ing: ["4 flautas de pollo", "lechuga", "crema", "queso fresco", "salsa verde", "rábano"] },
    { id: "jamaica-jengibre", st: 2, cat: "Bebidas", name: "Jamaica con Jengibre",
      ing: ["concentrado de jamaica", "jengibre fresco", "agua natural", "jarabe natural"], gar: "rodaja de limón", vaso: "vaso highball" },
    { id: "horchata-fresa", st: 2, cat: "Bebidas", name: "Horchata de Fresa",
      ing: ["horchata de arroz", "puré de fresa", "canela en polvo"], gar: "media fresa", vaso: "vaso highball" },
    { id: "mango-maracuya", st: 2, cat: "Bebidas", name: "Frappé de Mango y Maracuyá",
      ing: ["mango congelado", "pulpa de maracuyá", "hielo", "jarabe natural"], gar: "chamoy y Tajín en el borde", vaso: "copa huracán" },

    // ───────── ETAPA 3 ─────────
    { id: "ens-cesar", st: 3, cat: "Ensaladas", name: "Ensalada César de la Casa",
      ing: ["lechuga orejona", "aderezo césar", "crutones de ajo", "parmesano rallado", "pollo a la parrilla"], comp: ["pinzas"] },
    { id: "ens-betabel", st: 3, cat: "Ensaladas", name: "Ensalada de Betabel Rostizado",
      ing: ["betabel rostizado", "arúgula", "queso de cabra", "nuez garapiñada", "vinagreta de naranja"], comp: ["pinzas"] },
    { id: "ens-mango", st: 3, cat: "Ensaladas", name: "Ensalada Tropical",
      ing: ["mezcla de lechugas", "mango", "jícama", "pepino", "cacahuate garapiñado", "vinagreta de chile y limón"], comp: ["pinzas"] },
    { id: "ens-quinoa", st: 3, cat: "Ensaladas", name: "Bowl de Quinoa y Salmón",
      ing: ["quinoa", "salmón a la plancha (120 g)", "edamames", "aguacate", "zanahoria rallada", "aderezo de miso"] },
    { id: "sopa-tortilla", st: 3, cat: "Sopas", name: "Sopa de Tortilla",
      ing: ["caldo de jitomate y chile pasilla", "tiras de tortilla frita", "aguacate", "queso panela", "crema", "chicharrón"] },
    { id: "crema-elote", st: 3, cat: "Sopas", name: "Crema de Elote con Poblano",
      ing: ["crema de elote", "rajas poblanas", "granos de elote", "queso fresco"] },
    { id: "consome", st: 3, cat: "Sopas", name: "Consomé de Res",
      ing: ["caldo de res", "garbanzo", "arroz", "cebolla", "cilantro", "limón"] },
    { id: "margarita-clasica", st: 3, cat: "Cocteles", name: "Margarita Clásica",
      ing: ["tequila blanco", "licor de naranja", "jugo de limón", "jarabe de agave"], esc: "sal", gar: "rodaja de limón", vaso: "copa margarita",
      prep: "Shaker con hielo, agitar y colar en copa escarchada." },
    { id: "mojito", st: 3, cat: "Cocteles", name: "Mojito",
      ing: ["ron blanco", "hojas de hierbabuena", "jugo de limón", "jarabe natural", "agua mineral"], gar: "ramita de hierbabuena", vaso: "vaso highball",
      prep: "Machacar hierbabuena con limón y jarabe, agregar ron y hielo, completar con mineral." },
    { id: "paloma", st: 3, cat: "Cocteles", name: "Paloma",
      ing: ["tequila blanco", "refresco de toronja", "jugo de limón"], esc: "sal y chile", gar: "media luna de toronja", vaso: "vaso highball",
      prep: "Directo en el vaso con hielo." },
    { id: "pina-colada", st: 3, cat: "Cocteles", name: "Piña Colada",
      ing: ["ron blanco", "crema de coco", "jugo de piña", "hielo"], gar: "triángulo de piña y cereza", vaso: "copa huracán",
      prep: "Licuar todo con hielo." },

    // ───────── ETAPA 4 ─────────
    { id: "taco-arrachera", st: 4, cat: "Tacos", name: "Tacos de Arrachera",
      ing: ["arrachera a la parrilla (150 g)", "tortilla de maíz", "cebolla cambray asada", "guacamole", "cilantro"], comp: ["salsa de molcajete", "limones"], note: "Salen 3 tacos por orden." },
    { id: "taco-pescado", st: 4, cat: "Tacos", name: "Tacos de Pescado Estilo Baja",
      ing: ["pescado capeado", "tortilla de harina", "col morada", "pico de gallo", "aderezo de chipotle"], comp: ["limones"], note: "Salen 3 tacos por orden." },
    { id: "taco-cochinita", st: 4, cat: "Tacos", name: "Tacos de Cochinita",
      ing: ["cochinita pibil (150 g)", "tortilla de maíz", "cebolla morada encurtida", "habanero"], comp: ["salsa de habanero"], note: "Salen 3 tacos por orden." },
    { id: "taco-coliflor", st: 4, cat: "Tacos", name: "Tacos de Coliflor al Pastor",
      ing: ["coliflor adobada al pastor", "tortilla de maíz", "piña asada", "cebolla", "cilantro"], comp: ["salsa verde cruda"], note: "Opción vegana." },
    { id: "taco-camaron", st: 4, cat: "Tacos", name: "Tacos Gobernador de Camarón",
      ing: ["camarón salteado", "tortilla de maíz dorada", "queso manchego", "chile poblano", "cebolla"], comp: ["salsa de chile de árbol"] },
    { id: "mezcalita-pepino", st: 4, cat: "Cocteles", name: "Mezcalita de Pepino",
      ing: ["mezcal joven", "pepino licuado", "jugo de limón", "jarabe de agave"], esc: "sal de gusano", gar: "rodaja de pepino", vaso: "vaso old fashioned",
      prep: "Shaker con hielo, agitar y servir con hielo nuevo." },
    { id: "cantarito", st: 4, cat: "Cocteles", name: "Cantarito de la Casa",
      ing: ["tequila reposado", "jugo de naranja", "jugo de toronja", "jugo de limón", "refresco de toronja"], esc: "sal y chile", gar: "gajos de cítricos", vaso: "jarrito de barro",
      prep: "Directo en el jarrito con hielo, completar con refresco." },
    { id: "michelada", st: 4, cat: "Cocteles", name: "Michelada Cubana",
      ing: ["cerveza clara", "jugo de limón", "salsa inglesa", "salsa picante", "jugo sazonador"], esc: "sal y chile", vaso: "tarro escarchado",
      prep: "Preparado en el tarro y la cerveza se sirve a la vista." },
    { id: "carajillo", st: 4, cat: "Cocteles", name: "Carajillo",
      ing: ["licor de vainilla", "espresso doble"], gar: "3 granos de café", vaso: "vaso old fashioned",
      prep: "Agitar el espresso con licor y hielo hasta hacer espuma; servir colado." },

    // ───────── ETAPA 5 ─────────
    { id: "pizza-margarita", st: 5, cat: "Pizzas", name: "Pizza Margarita",
      ing: ["masa delgada", "salsa de tomate", "mozzarella fresca", "albahaca", "aceite de oliva"] },
    { id: "pizza-pastor", st: 5, cat: "Pizzas", name: "Pizza al Pastor",
      ing: ["masa delgada", "salsa de tomate", "mozzarella", "carne al pastor", "piña asada", "cebolla", "cilantro"] },
    { id: "pizza-hongos", st: 5, cat: "Pizzas", name: "Pizza de Hongos y Trufa",
      ing: ["masa delgada", "crema de ajo", "mozzarella", "mezcla de hongos", "aceite de trufa", "arúgula"] },
    { id: "pizza-pepperoni", st: 5, cat: "Pizzas", name: "Pizza de Pepperoni y Miel Picante",
      ing: ["masa delgada", "salsa de tomate", "mozzarella", "pepperoni", "miel con chile de árbol"] },
    { id: "pasta-pomodoro", st: 5, cat: "Pastas", name: "Spaghetti Pomodoro",
      ing: ["spaghetti", "salsa pomodoro", "albahaca", "parmesano"], comp: ["pan de ajo"] },
    { id: "pasta-alfredo", st: 5, cat: "Pastas", name: "Fettuccine Alfredo con Pollo",
      ing: ["fettuccine", "salsa alfredo", "pollo a la parrilla", "parmesano", "pimienta negra"], comp: ["pan de ajo"] },
    { id: "pasta-chipotle", st: 5, cat: "Pastas", name: "Penne al Chipotle con Camarón",
      ing: ["penne", "crema de chipotle", "camarón salteado", "cebollín"], comp: ["pan de ajo"] },
    { id: "lasana", st: 5, cat: "Pastas", name: "Lasaña Boloñesa",
      ing: ["láminas de pasta", "salsa boloñesa", "bechamel", "mozzarella", "parmesano"], comp: ["pan de ajo", "ensalada side"] },
    { id: "cervezas", st: 5, cat: "Cervezas", name: "Cervezas", list: true,
      ing: ["Clara de barril", "Oscura de barril", "Lager nacional", "Pilsner nacional", "Ámbar nacional", "Cerveza sin alcohol"] },
    { id: "artesanales", st: 5, cat: "Cervezas", name: "Cervezas artesanales", list: true,
      ing: ["IPA del Valle", "Stout de Café", "Pale Ale de la Sierra", "Trigo con Naranja"] },

    // ───────── ETAPA 6 ─────────
    { id: "rib-eye", st: 6, cat: "Platos fuertes", name: "Rib Eye a la Parrilla",
      ing: ["rib eye (350 g)", "mantequilla de hierbas", "papa rostizada", "espárragos", "chimichurri"], note: "Pregunta siempre el término." },
    { id: "salmon", st: 6, cat: "Platos fuertes", name: "Salmón en Costra de Pistache",
      ing: ["salmón (200 g)", "costra de pistache", "puré de camote", "espinaca salteada", "salsa de mantequilla y limón"] },
    { id: "pollo-mole", st: 6, cat: "Platos fuertes", name: "Pechuga en Mole Poblano",
      ing: ["pechuga de pollo (220 g)", "mole poblano", "ajonjolí", "arroz rojo", "frijoles refritos"], comp: ["4 tortillas de maíz"] },
    { id: "hamburguesa", st: 6, cat: "Platos fuertes", name: "Hamburguesa de la Casa",
      ing: ["carne de res (200 g)", "pan brioche", "queso cheddar", "tocino", "cebolla caramelizada", "lechuga", "jitomate", "pepinillos"], comp: ["papas a la francesa", "cátsup y mostaza"] },
    { id: "enchiladas", st: 6, cat: "Platos fuertes", name: "Enchiladas Suizas",
      ing: ["3 tortillas rellenas de pollo", "salsa verde con crema", "queso manchego gratinado", "cebolla morada"], comp: ["arroz rojo", "frijoles refritos"] },
    { id: "pulpo", st: 6, cat: "Platos fuertes", name: "Pulpo Zarandeado",
      ing: ["pulpo (220 g)", "adobo zarandeado", "papas cambray", "ensalada de pepino"] },
    { id: "espresso-martini", st: 6, cat: "Mixología", name: "Espresso Martini de Cajeta",
      ing: ["vodka", "licor de café", "espresso", "cajeta"], gar: "3 granos de café", vaso: "copa martini",
      prep: "Shaker con hielo, agitar fuerte y colar." },
    { id: "jamaica-sour", st: 6, cat: "Mixología", name: "Jamaica Sour",
      ing: ["mezcal joven", "jarabe de jamaica", "jugo de limón", "clara de huevo"], gar: "flor de jamaica deshidratada", vaso: "copa coupé",
      prep: "Agitar en seco, luego con hielo y colar." },
    { id: "gin-pepino", st: 6, cat: "Mixología", name: "Gin de Pepino y Albahaca",
      ing: ["ginebra", "pepino", "albahaca", "jugo de limón", "agua tónica"], gar: "listón de pepino", vaso: "copa de balón",
      prep: "Machacar pepino y albahaca, agregar ginebra y limón, hielo y completar con tónica." },
    { id: "negroni-mezcal", st: 6, cat: "Mixología", name: "Negroni de Mezcal",
      ing: ["mezcal joven", "vermut rojo", "bitter rojo"], gar: "piel de naranja", vaso: "vaso old fashioned",
      prep: "Revolver en vaso mezclador con hielo y servir sobre un cubo grande." },
    { id: "tamarindo-picante", st: 6, cat: "Mixología", name: "Tamarindo Picante",
      ing: ["tequila reposado", "pulpa de tamarindo", "jugo de limón", "jarabe de chile"], esc: "chamoy y Tajín", gar: "banderilla de tamarindo", vaso: "vaso old fashioned",
      prep: "Shaker con hielo y servir con hielo nuevo." },

    // ───────── ETAPA 7 ─────────
    { id: "ninos-nuggets", st: 7, cat: "Niños", name: "Nuggets de Pollo",
      ing: ["6 nuggets de pollo", "papas a la francesa", "bastones de zanahoria"], comp: ["cátsup"] },
    { id: "ninos-quesadillas", st: 7, cat: "Niños", name: "Quesadillas de Harina",
      ing: ["2 tortillas de harina", "queso oaxaca", "frijoles refritos"] },
    { id: "ninos-pasta", st: 7, cat: "Niños", name: "Pasta con Mantequilla",
      ing: ["coditos", "mantequilla", "parmesano"] },
    { id: "churros", st: 7, cat: "Postres", name: "Churros con Cajeta",
      ing: ["5 churros", "azúcar con canela", "cajeta", "chocolate caliente"] },
    { id: "pastel-chocolate", st: 7, cat: "Postres", name: "Pastel Tibio de Chocolate",
      ing: ["pastel de chocolate con centro líquido", "helado de vainilla", "frutos rojos"], note: "Tarda 12 minutos: avísale al cliente." },
    { id: "flan", st: 7, cat: "Postres", name: "Flan de Queso",
      ing: ["flan de queso crema", "caramelo", "frutos rojos"] },
    { id: "pay-limon", st: 7, cat: "Postres", name: "Pay de Limón",
      ing: ["base de galleta", "relleno de limón", "merengue tostado"] },
    { id: "pan-elote", st: 7, cat: "Postres", name: "Pan de Elote",
      ing: ["pan de elote tibio", "helado de vainilla", "cajeta"] },

    // ───────── ETAPA 8 ─────────
    { id: "tequilas", st: 8, cat: "Licores", name: "Tequilas", list: true,
      ing: ["Blanco de la casa", "Reposado de la casa", "Añejo de la casa", "Cristalino", "Extra añejo"] },
    { id: "mezcales", st: 8, cat: "Licores", name: "Mezcales", list: true,
      ing: ["Espadín joven", "Tobalá", "Cuishe", "Espadín reposado"] },
    { id: "whiskies", st: 8, cat: "Licores", name: "Whiskies", list: true,
      ing: ["Escocés 12 años", "Bourbon", "Tennessee", "Irlandés", "Escocés de malta 15 años"] },
    { id: "rones", st: 8, cat: "Licores", name: "Rones", list: true,
      ing: ["Ron blanco", "Ron añejo", "Ron especiado", "Ron 12 años"] },
    { id: "ginebras-vodkas", st: 8, cat: "Licores", name: "Ginebras y vodkas", list: true,
      ing: ["Ginebra London Dry", "Ginebra de pepino", "Vodka premium", "Vodka saborizado"] },
    { id: "digestivos", st: 8, cat: "Licores", name: "Aperitivos y digestivos", list: true,
      ing: ["Licor de café", "Licor de vainilla", "Crema irlandesa", "Licor de almendra", "Bitter rojo", "Licor de hierbas"] },

    // ───────── ETAPA 9 ─────────
    { id: "v-malbec", st: 9, cat: "Vinos tintos", name: "Malbec Reserva de los Andes", wine: true, copa: true,
      origin: "Mendoza, Argentina", grape: "Malbec", notes: "ciruela, mora, vainilla; cuerpo medio-alto" },
    { id: "v-cabernet", st: 9, cat: "Vinos tintos", name: "Cabernet del Valle", wine: true, copa: true,
      origin: "Valle de Guadalupe, México", grape: "Cabernet Sauvignon", notes: "grosella negra, pimiento, cedro; taninos firmes" },
    { id: "v-tempranillo", st: 9, cat: "Vinos tintos", name: "Tempranillo Crianza", wine: true,
      origin: "Rioja, España", grape: "Tempranillo", notes: "cereza, tabaco, vainilla; redondo" },
    { id: "v-pinot", st: 9, cat: "Vinos tintos", name: "Pinot Noir de la Costa", wine: true,
      origin: "California, Estados Unidos", grape: "Pinot Noir", notes: "fresa, cereza roja, hongos; ligero" },
    { id: "v-nebbiolo", st: 9, cat: "Vinos tintos", name: "Nebbiolo de Ensenada", wine: true,
      origin: "Valle de Guadalupe, México", grape: "Nebbiolo", notes: "rosa seca, cereza ácida, regaliz; tánico" },
    { id: "v-sauvignon", st: 9, cat: "Vinos blancos", name: "Sauvignon Blanc del Sur", wine: true, copa: true,
      origin: "Marlborough, Nueva Zelanda", grape: "Sauvignon Blanc", notes: "maracuyá, toronja, pasto recién cortado; muy fresco" },
    { id: "v-chardonnay", st: 9, cat: "Vinos blancos", name: "Chardonnay Barrica", wine: true,
      origin: "Valle de Guadalupe, México", grape: "Chardonnay", notes: "piña, mantequilla, vainilla; cremoso" },
    { id: "v-albarino", st: 9, cat: "Vinos blancos", name: "Albariño Atlántico", wine: true,
      origin: "Rías Baixas, España", grape: "Albariño", notes: "durazno, flor blanca, salinidad; ideal con mariscos" },
    { id: "v-espumoso", st: 9, cat: "Vinos blancos", name: "Espumoso Brut (espumoso)", wine: true, copa: true,
      origin: "Penedés, España", grape: "Macabeo, Xarel·lo y Parellada", notes: "manzana verde, pan tostado; burbuja fina" },
    { id: "v-rosado", st: 9, cat: "Vino rosado", name: "Rosado de Garnacha", wine: true, copa: true,
      origin: "Navarra, España", grape: "Garnacha", notes: "fresa, sandía, pétalos de rosa; seco y fresco" }
  ],

  // Ligas a los documentos vivos del restaurante (por ejemplo, checklists en Google Drive).
  // t = título, d = descripción corta, url = https://... o una página de la propia app. Si la lista está vacía, la sección no aparece.
  docs: [
    { t: "Checklist de apertura", d: "Lo que se revisa antes de abrir el piso (ejemplo)", url: "ejemplos/checklist-apertura.html" },
    { t: "Aviso de privacidad", d: "Qué datos guarda esta app y para qué", url: "privacidad.html" }
  ],

  // Códigos de marcaje en comanda (etapa final)
  codes: [
    { c: "18", m: "Platillo de niño" },
    { c: "86", m: "Se terminó (sin existencia)" },
    { c: "90", m: "Quedan pocas porciones" },
    { c: "A1", m: "Alergia: avisar a cocina en persona" },
    { c: "VIP", m: "Mesa de cortesía o cliente frecuente" }
  ],

  // Reglas y notas que se preguntan en servicio
  rules: [
    { id: "r-receta", st: 1, q: "¿Se puede modificar una receta?", a: "Solo quitar ingredientes. Agregar o cambiar algo lo autoriza el gerente." },
    { id: "r-totopos", st: 1, q: "¿Se cobran los totopos extra del guacamole?", a: "La primera recarga es cortesía; la segunda se cobra." },
    { id: "r-pinzas", st: 3, q: "¿Qué complemento llevan las ensaladas?", a: "Pinzas, en todas menos el Bowl de Quinoa." },
    { id: "r-proteina", st: 3, q: "¿Qué proteína extra se puede agregar a una ensalada?", a: "Pollo a la parrilla, salmón o camarón." },
    { id: "r-tacos", st: 4, q: "¿Cuántos tacos salen por orden?", a: "3 tacos, salvo que el cliente pida orden de 5." },
    { id: "r-pastas", st: 5, q: "¿Qué complemento llevan todas las pastas?", a: "Pan de ajo. La Lasaña además lleva ensalada side." },
    { id: "r-termino", st: 6, q: "¿Qué preguntas siempre al vender un corte?", a: "El término: rojo, medio rojo, medio, tres cuartos o bien cocido." },
    { id: "r-ninos", st: 7, q: "¿Qué bebida incluye el menú de niños?", a: "Limonada natural o agua de jamaica." },
    { id: "r-pastel", st: 7, q: "¿Cuánto tarda el Pastel Tibio de Chocolate?", a: "12 minutos. Ofrécelo desde el plato fuerte." },
    { id: "r-copa", st: 9, q: "¿Qué vinos se sirven por copa? (5)", a: "Malbec Reserva, Cabernet del Valle, Sauvignon Blanc, Espumoso Brut y Rosado de Garnacha." },
    { id: "r-alergia", st: 10, q: "¿Qué haces si un cliente tiene una alergia?", a: "Marcas A1 en la comanda y lo avisas a cocina en persona." },
    { id: "r-identificacion", st: 10, q: "¿Cuándo pides identificación?", a: "Siempre que vendas alcohol a alguien que parezca menor de 30 años." },
    { id: "r-final", st: 10, q: "¿Cómo es la etapa final de la capacitación?", a: "Turnos como sombra de un mesero: marcaje de comanda, tiempos y códigos." }
  ],

  // Patrones que ayudan a memorizar en bloque
  hints: {
    "Entradas": [
      "Tortillas: Queso Fundido (harina) y Chicharrón de Queso (maíz).",
      "Rajas poblanas: Queso Fundido y Empanadas de Elote.",
      "Mermelada de mango con habanero: Camarones al Coco."
    ],
    "Bebidas": [
      "Vaso highball en casi todas; el Agua de Pepino va en jarra individual y el Frappé en copa huracán.",
      "Jarabe natural: Limonada de Menta, Naranjada, Agua de Pepino, Jamaica con Jengibre y Frappé."
    ],
    "Ensaladas": [
      "Vinagretas: naranja (Betabel), chile y limón (Tropical). Aderezo de miso: Bowl de Quinoa."
    ],
    "Sopas": [
      "Rajas poblanas: Crema de Elote. Chicharrón y tiras de tortilla: Sopa de Tortilla."
    ],
    "Cocteles": [
      "Escarcha de sal: Margarita. Sal y chile: Paloma, Cantarito y Michelada. Sal de gusano: Mezcalita de Pepino.",
      "Copa huracán: Piña Colada. Jarrito de barro: Cantarito."
    ],
    "Tacos": [
      "Todos salen 3 por orden. Tortilla de harina solo en los de pescado.",
      "Opción vegana: Coliflor al Pastor."
    ],
    "Pizzas": [
      "Todas en masa delgada. Crema de ajo en lugar de tomate: Hongos y Trufa."
    ],
    "Pastas": [
      "Todas llevan pan de ajo. La Lasaña además ensalada side."
    ],
    "Platos fuertes": [
      "Arroz rojo y frijoles: Pechuga en Mole y Enchiladas Suizas.",
      "Chimichurri: Rib Eye. Costra de pistache: Salmón."
    ],
    "Mixología": [
      "Mezcal: Jamaica Sour y Negroni de Mezcal. Granos de café: Espresso Martini (y el Carajillo)."
    ],
    "Postres": [
      "Helado de vainilla: Pastel Tibio y Pan de Elote. Cajeta: Churros y Pan de Elote."
    ],
    "Vinos tintos": [
      "Dos del Valle de Guadalupe: Cabernet y Nebbiolo. Por copa: Malbec y Cabernet."
    ]
  }
};
