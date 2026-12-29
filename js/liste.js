/* Dünya Mutfağı – akıllı alışveriş listesi.
   Farklı tariflerdeki aynı malzemeyi toplar (3 domates + 2 domates = 5 domates), market reyonuna göre gruplar,
   dolabında olanları ve su/tuz gibi evde bulunanları ayrı gösterir. */
(function () {
  "use strict";
  function en() { return LANG === "en"; }
  function T(a, b) { return en() ? b : a; }
  function norm(s) { return String(s || "").toLocaleLowerCase("tr").replace(/ı/g, "i").replace(/ş/g, "s").replace(/ğ/g, "g").replace(/ç/g, "c").replace(/ö/g, "o").replace(/ü/g, "u").replace(/â/g, "a").replace(/î/g, "i").normalize("NFD").replace(/[̀-ͯ]/g, ""); }

  var REYON = { sebze: ["Sebze ve meyve", "Fruit and vegetables"], et: ["Et, tavuk ve balık", "Meat, poultry and fish"], sut: ["Süt, peynir ve yumurta", "Dairy and eggs"], kuru: ["Bakliyat, un ve makarna", "Grains, flour and pasta"], firin: ["Ekmek ve fırın", "Bakery"], sos: ["Yağ, sos ve konserve", "Oils, sauces and tins"], baharat: ["Baharat ve otlar", "Spices and herbs"], tatli: ["Tatlı malzemesi ve kuruyemiş", "Baking and nuts"], icecek: ["İçecek", "Drinks"], diger: ["Diğer", "Other"], ev: ["Evde vardır", "Probably at home"] };
  var SIRA = ["sebze", "et", "sut", "kuru", "firin", "sos", "baharat", "tatli", "icecek", "diger", "ev"];

  /* reyon|Türkçe|İngilizce|tr kökleri|en kökleri (aksansız) */
  var S = `ev|Su|Water|(sicak |ilik |soguk |kaynar |kaynamis )?su(?! bardag)(?=$|[ ,(])|(warm |cold |hot |boiling |ice |lukewarm |filtered )*(tap )?water(?=$|[ ,(])
ev|Buz|Ice|buz(?=$| )|ice( cubes?)?(?=$|,)
ev|Tuz|Salt|(deniz |iyotlu )?tuz(?=$|[ ,(])|(kosher |sea |table |fine |coarse )*salt(?=$|[ ,(])
sebze|Kuru domates|Sun-dried tomatoes|kuru(tulmus)? domates|sun.?dried tomato
sos|Domates salçası|Tomato paste|(domates )?salca(si)?(?=$|[ ,(])|tomato paste
sos|Biber salçası|Pepper paste|biber salcasi|pepper paste
sos|Domates sosu|Tomato sauce|domates sosu|tomato (sauce|puree|passata)|passata
sos|Konserve domates|Canned tomatoes|konserve domates|(canned|crushed|stewed) tomato
sos|Ketçap|Ketchup|ketcap|(tomato )?ketchup
sebze|Kiraz domates|Cherry tomatoes|(kiraz|ceri|cherry) domates|(cherry|grape) tomato
sebze|Domates|Tomato|domates|(ripe |roma |plum )*tomato
sebze|Taze soğan|Spring onion|(taze|yesil) sogan|(green|spring) onions?|scallion
baharat|Soğan tozu|Onion powder|sogan tozu|onion powder
sebze|Arpacık soğan|Shallots|arpacik sogan|shallot
sebze|Kırmızı soğan|Red onion|(kirmizi|mor) sogan|red onion
sebze|Soğan|Onion|(kuru )?sogan|((yellow|white|brown) )?onion
baharat|Sarımsak tozu|Garlic powder|sarimsak tozu|garlic (powder|salt|granules)
sebze|Sarımsak|Garlic|sarimsak|garlic
sebze|Tatlı patates|Sweet potato|tatli patates|(sweet potato|yam)(e?s)?
sebze|Patates|Potato|patates|potato
sebze|Havuç|Carrot|havuc|carrot
sebze|Patlıcan|Aubergine|(kemer |bostan )?patlican|eggplant|aubergine
sebze|Kabak|Courgette|(sakiz )?kaba[kg]|zucchini|courgette
sebze|Balkabağı|Pumpkin|balkabagi|bal kabagi|pumpkin(?! pie)|(butternut |winter )?squash
sebze|Salatalık|Cucumber|salatalik|cucumber
sebze|Pırasa|Leek|pirasa|leek
sebze|Ispanak|Spinach|ispanak|spinach
sebze|Pazı|Chard|pazi|(swiss )?chard
sebze|Lahana|Cabbage|(beyaz |kirmizi |mor |cin )?lahana|((napa|chinese|red|green|white|savoy) )?cabbage|bok choy
sebze|Karnabahar|Cauliflower|karnabahar|cauliflower
sebze|Brokoli|Broccoli|brokoli|broccoli
sebze|Marul|Lettuce|marul|(iceberg |romaine )?lettuce
sebze|Roka|Rocket|roka|arugula|rocket
sebze|Kereviz|Celery|kereviz|celery(?! (seed|salt))
sebze|Taze fasulye|Green beans|taze fasulye|(green|string|french) beans?
sebze|Bamya|Okra|bamya|okra
sebze|Enginar|Artichoke|enginar|artichoke
sebze|Kuşkonmaz|Asparagus|kuskonmaz|asparagus
sebze|Turp|Radish|turp|radish|daikon
sebze|Şalgam / kök sebze|Turnip / roots|salgam|turnip|parsnip|rutabaga|cassava|cocoyam|taro|celeriac|jicama
sebze|Fasulye filizi|Bean sprouts|fasulye filizi|bean sprouts?
sebze|Yeşillik|Leafy greens|kara ?lahana|asma yapra|collard|kale(?=$|[ ,])|((mustard|leafy|mixed) )?greens|water ?cress
sebze|Şeftali, armut, kayısı|Peaches, pears|seftali|armut|ayva|peach|pear(?=$|s|[ ,])|apricot(?! jam)|plum(?=$|s)
et|Kerevit|Crayfish|kerevit|(ground )?(crayfish|crawfish)
sos|Hoisin sosu|Hoisin sauce|hoisin|hoisin
sos|Barbekü sosu|Barbecue sauce|barbeku|(barbecue|bbq) sauce
sos|Bulyon|Stock cube|bulyon|((seasoning|bouillon|stock|maggi) )(cubes?|powder)
sebze|Pancar|Beetroot|pancar|beet(root)?s?
sebze|Mantar|Mushroom|(kultur |kuru )?mantar|((button|shiitake|dried|white|porcini) )*mushroom
sebze|Mısır|Corn|(tatli |konserve )?misir(?! (unu|nisastasi|ekmegi))|(sweet ?)?corn(?! ?(starch|flour|meal|syrup|bread|tortilla))|maize(?! (flour|meal))
sebze|Bezelye|Peas|bezelye|(frozen |green |garden )*peas
sebze|Dolmalık biber|Bell pepper|(dolmalik|kapya|kirmizi|yesil|sari) (kapya )?biber|((red|green|yellow|orange|sweet) )*(bell |capsicum )pepper|(green|red|sweet) peppers?|capsicum
sebze|Sivri biber|Green chilli|(sivri|carliston|yesil sivri) biber|(green chil|jalape|serrano)[a-z]*
sebze|Acı biber|Chilli|(aci|taze aci) (kirmizi )?biber(?! sos)|((red|fresh|hot|thai|dried|bird.?s eye|habanero|scotch bonnet|birds eye) )*(chill?i|chile)( pepper)?s?(?! (powder|flake|sauce))|habanero|scotch bonnet
sebze|Avokado|Avocado|avokado|avocado
sebze|Zencefil|Ginger|(taze )?zencefil(?! toz)|(fresh |root )*ginger(?!( powder|bread| ale))( root)?
baharat|Toz zencefil|Ground ginger|toz zencefil|(ground|powdered|dried) ginger
sos|Limon suyu|Lemon juice|limon suyu|(fresh )?lemon juice|juice of [^ ]+ lemon
sos|Misket limonu suyu|Lime juice|(lime|misket limonu) suyu|lime juice
sebze|Limon|Lemon|limon(?! otu| tuzu)|lemon(?! ?grass)
sebze|Misket limonu|Lime|lime|misket limonu|lime(?=$|s|[ ,])
sebze|Limon otu|Lemongrass|limon otu|lemon ?grass
sebze|Portakal|Orange|portakal|orange(?! (blossom|flower|bell))
sebze|Elma|Apple|elma(?! sirke)|((green|granny smith|tart) )?apple(?! cider| sauce|sauce| juice)
sebze|Muz|Banana|muz(?=$| )|banana|plantain
sebze|Çilek|Strawberry|cilek|strawberr
sebze|Ananas|Pineapple|ananas|pineapple
sebze|Mango|Mango|mango|mango
sebze|Nar|Pomegranate|nar(?! eksi)(?=$|[ ,(])|nar tanesi|pomegranate(?! (molasses|syrup))
sebze|Böğürtlen ve yaban mersini|Berries|yaban mersini|bogurtlen|ahududu|(blue|rasp|black|cran)berr
sebze|Maydanoz|Parsley|maydanoz|((flat.leaf|fresh|italian) )*parsley
sebze|Dereotu|Dill|dereotu|dill(?! pickle)
sebze|Taze nane|Fresh mint|(taze )?nane|(fresh )?mint
baharat|Kuru nane|Dried mint|kuru nane|dried mint
sebze|Kişniş|Coriander leaves|(taze )kisnis|cilantro|(fresh|chopped) coriander|coriander lea
sebze|Fesleğen|Basil|feslegen|((fresh|thai) )?basil
sebze|Taze sarımsak|Garlic chives|chive|chive
et|Dana kıyma|Minced beef|(dana |az yagli )?kiyma|((lean )?(ground|minced) (beef|meat|lamb|pork)|minced? meat|beef mince)
et|Tavuk göğsü|Chicken breast|tavuk gogsu|(boneless,? )?(skinless,? )?chicken breast
et|Tavuk but|Chicken thighs|tavuk but|chicken (thigh|leg|drumstick)
sos|Et suyu|Stock|(et|tavuk|sebze|balik|kemik) suyu|((beef|chicken|vegetable|fish|meat|bone) )?(stock|broth|bouillon)
et|Tavuk|Chicken|(butun )?tavuk|(whole )?chicken
et|Hindi|Turkey|hindi(?=$| )(?! ?stan)|turkey
et|Sucuk|Sausage|sucuk|sosis|((italian|pork|smoked|andouille) )*sausage|chorizo|kielbasa
et|Pastırma|Bacon|pastirma|bacon(?! fat)|pancetta|guanciale
et|Jambon|Ham|jambon|ham(?=$|[ ,])|prosciutto
et|Kuzu eti|Lamb|kuzu|lamb|mutton|goat
et|Dana eti|Beef|dana|bonfile|antrikot|kusbasi( et)?|biftek|(stewing |chuck |corned )*beef|steak|brisket|oxtail
et|Domuz eti|Pork|domuz|pork
et|Karides|Prawns|(iri )?karides|shrimp|prawn
et|Somon|Salmon|somon|(smoked )?salmon
et|Ton balığı|Tuna|ton baligi|tuna
sos|Hamsi / ançüez|Anchovy|ancuez|anchov
et|Balık|Fish|(levrek|cipura|hamsi|morina|uskumru|beyaz balik|balik)(?! sos)|((white|dried|firm) )*fish(?! sauce| stock)|cod(?=$| )|tilapia|snapper|mackerel
et|Midye ve kalamar|Shellfish|midye|kalamar|ahtapot|mussel|clam|squid|octopus|crab|lobster|scallop|oyster(?! sauce)
sut|Yumurta|Egg|yumurta|((large|medium|beaten|whole) )*eggs?(?! ?(plant|noodle|roll))|egg (yolk|white)
sut|Yoğurt|Yogurt|(suzme )?yogurt|((plain|greek|natural) )*yogh?urt
sut|Tereyağı|Butter|tereyag|((unsalted|salted|melted|softened) )*butter(?!( ?milk| bean| ?nut|scotch))
sut|Ghee|Ghee|ghee|ghee
sos|Margarin|Margarine|margarin|margarine|shortening|lard
sut|Kaymak / krema|Cream|(sivi )?krema|kaymak|((heavy|whipping|double|single|light|cooking|thick) )+cream|cream(?! (cheese|of))
sut|Ekşi krema|Sour cream|eksi krema|sour cream|creme fraiche
sut|Krem peynir|Cream cheese|(krem|labne) ?peynir|labne|cream cheese
sut|Mascarpone|Mascarpone|mascarpone|mascarpone
sut|Mozzarella|Mozzarella|mozzarella|(fresh )?mozzarella
sut|Parmesan|Parmesan|parmesan|parme[sz][ae]n|pecorino|parmigiano
sut|Beyaz peynir|Feta|beyaz peynir|feta
sut|Kaşar peyniri|Cheddar|kasar|((grated|sharp) )*cheddar|(monterey|colby) jack
sut|Peynir|Cheese|peynir|cheese
sut|Labne|Labneh|labneh|labneh
sos|Hindistan cevizi sütü|Coconut milk|hindistan cevizi sutu|coconut (milk|cream)
sut|Kondense süt|Condensed milk|(kondense|yogunlastirilmis) sut|(sweetened )?(condensed|evaporated) milk
sut|Ayran / buttermilk|Buttermilk|ayran|buttermilk
sut|Süt|Milk|sut(?=$|[ ,(])|((whole|skim|warm|fresh|full.fat|powdered|dry) )*milk
kuru|Tofu|Tofu|tofu|tofu
kuru|Pirinç unu|Rice flour|pirinc unu|rice flour
kuru|Pirinç|Rice|(baldo |basmati |yasemin |osmancik |japon )?pirin[cç]i?|((basmati|jasmine|long.grain|short.grain|white|brown|arborio|sushi|cooked|glutinous|sticky) )*rice(?!( (wine|vinegar|noodle|paper|krisp|vermi)))
kuru|Bulgur|Bulgur|(ince |kofte.lik |pilavlik )?bulgur|bulgh?ur
kuru|İrmik|Semolina|irmik|semolina
kuru|Kuskus|Couscous|kuskus|couscous
kuru|Mısır unu|Cornmeal|misir unu|corn ?meal|polenta|maize (flour|meal)|masa
tatli|Mısır nişastası|Cornstarch|(misir |bugday |patates )?nisasta|(corn|potato|tapioca) ?(starch|flour)|starch
kuru|Galeta unu|Breadcrumbs|galeta|(dry |panko )?bread ?crumbs?|panko
kuru|Tam buğday unu|Wholemeal flour|(tam bugday|kepekli) un|(whole.?wheat|wholemeal) flour
kuru|Un|Flour|un(?=$|[ ,(])|((all.purpose|plain|bread|self.raising|self.rising|white|wheat|cake|strong|sifted) )*flour
kuru|Yulaf|Oats|yulaf|((rolled|quick) )?oat(s|meal)?
kuru|Spagetti|Spaghetti|spagetti|spaghetti|linguine
kuru|Makarna|Pasta|makarna|((elbow|cooked) )*(pasta|macaroni|penne|lasagne|lasagna|fettuccine|rigatoni)
kuru|Erişte / noodle|Noodles|eriste|noodle|sehriye|((egg|rice|udon|soba|ramen|glass) )?noodle|vermicelli
kuru|Kırmızı mercimek|Red lentils|kirmizi mercimek|red lentil|masoor
kuru|Yeşil mercimek|Green lentils|(yesil )?mercimek|((green|brown|black) )?lentil|dal(?=$| )|dahl|urad
kuru|Nohut|Chickpeas|nohut|(chick ?pea|garbanzo)
kuru|Barbunya / kırmızı fasulye|Kidney beans|barbunya|(kidney|pinto|red|black) beans?
kuru|Kuru fasulye|White beans|((kuru|beyaz|iri beyaz) )*fasulye|((white|navy|cannellini|lima|dried|broad|fava) )*beans?(?! (sprout|paste))
firin|Yufka / milföy|Filo / puff pastry|yufka|milfoy|(phyllo|filo|puff) (pastry|dough)|pastry
firin|Tortilla / lavaş|Tortillas / flatbread|tortilla|lavas|((corn|flour) )?tortilla|pita|flatbread|naan
firin|Ekmek|Bread|(bayat )?ekmek|((stale|white|crusty|french|sourdough) )*bread(?! ?crumb)|baguette|buns?(?=$| )|bread rolls?
sos|Zeytinyağı|Olive oil|(sizma )?zeytinyag|((extra.?virgin|virgin|light) )*olive oil|evoo
sos|Susam yağı|Sesame oil|susam yag|(toasted )?sesame oil
sos|Ayçiçek yağı|Vegetable oil|(sivi|aycicek|bitkisel|misir) ?yag|((vegetable|canola|sunflower|corn|peanut|cooking|neutral|frying|coconut|groundnut|mustard|palm|red) )*oil(?=$|[ ,(])
sos|Soya sosu|Soy sauce|soya sos|((dark|light) )?soya? sauce|shoyu|tamari
sos|Balık sosu|Fish sauce|balik sosu|fish sauce
sos|İstiridye sosu|Oyster sauce|istiridye sosu|oyster sauce
sos|Worcestershire sosu|Worcestershire sauce|worcester|worcester[a-z]*( sauce)?
sos|Acı sos|Hot sauce|aci (biber )?sos|((hot|chil+i|tabasco|sriracha|pepper) )sauce|tabasco|sriracha
sos|Mayonez|Mayonnaise|mayonez|mayo
sos|Hardal|Mustard|hardal|((dijon|yellow|wholegrain) )?mustard(?! (seed|oil|powder))
sos|Nar ekşisi|Pomegranate molasses|nar eksisi|pomegranate (molasses|syrup)
sos|Tahin|Tahini|tahin|tahini
sos|Sirke|Vinegar|((elma|uzum|pirinc|siyah|beyaz) )?sirke|((apple cider|cider|white|red wine|rice|rice wine|balsamic|malt|wine) )*vinegar
sos|Zeytin|Olives|((siyah|yesil) )?zeytin(?! ?yag)|((black|green|kalamata) )*olives?(?! oil)
sos|Turşu / kapari|Pickles / capers|tursu|kapari|pickle|gherkin|caper
sos|Fıstık ezmesi|Peanut butter|fistik ezmesi|peanut butter
baharat|Karabiber|Black pepper|kara ?biber|((freshly|ground|cracked|fresh) )*(black|white|ground) (pepper)(corns?)?|peppercorn|pepper(?=$|,| to taste)
baharat|Pul biber|Chilli flakes|(pul biber|kirmizi pul|isot)|(red |crushed )*(chil+i|chile|pepper) flakes?
baharat|Toz kırmızı biber|Paprika|(aci |tatli )?(toz (kirmizi )?biber|kirmizi toz biber)|((sweet|smoked|hot) )*paprika
baharat|Acı toz biber|Chilli powder|cayenne|(cayenne( pepper)?|chil+i powder|chile powder|chipotle)
baharat|Kimyon|Cumin|kimyon|((ground|whole) )*cumin
baharat|Kişniş tohumu|Ground coriander|(toz |tane )?kisnis( tohumu)?|((ground|whole) )*coriander( seed| powder)?
baharat|Zerdeçal|Turmeric|zerdecal|(ground )?turmeric|haldi
baharat|Köri|Curry powder|kori|curry (powder|lea|paste)|curry(?=$)
baharat|Garam masala|Garam masala|garam masala|garam masala
baharat|Tarçın|Cinnamon|tarcin|(ground )?cinnamon
baharat|Karanfil|Cloves|karanfil|(whole |ground )*cloves(?! (of )?garlic)(?=$|[ ,])
baharat|Kakule|Cardamom|kakule|((green|ground|black) )*cardamom
baharat|Yenibahar|Allspice|yenibahar|yeni bahar|allspice
baharat|Muskat|Nutmeg|muskat|nutmeg|mace
baharat|Defne yaprağı|Bay leaf|defne|bay lea
baharat|Kekik|Thyme / oregano|kekik|((dried|fresh|mexican) )*(oregano|thyme|marjoram)
baharat|Biberiye|Rosemary|biberiye|rosemary
baharat|Adaçayı|Sage|adacayi|sage
baharat|Safran|Saffron|safran|saffron
baharat|Sumak|Sumac|sumak|sumac
baharat|Anason / rezene|Aniseed / fennel|anason|rezene|(star )?anise|fennel
baharat|Hardal tohumu|Mustard seed|hardal tohumu|mustard (seed|powder)
baharat|Çemen|Fenugreek|cemen|fenugreek|methi
baharat|Susam|Sesame seeds|(corek otu|susam)(?! yag)|sesame( seeds?)?(?! oil)|nigella
baharat|Kuru fesleğen|Dried basil|kuru feslegen|dried basil
tatli|Pudra şekeri|Icing sugar|pudra sekeri|(powdered|icing|confectioner.?s'?) sugar
tatli|Esmer şeker|Brown sugar|esmer seker|((light|dark) )?brown sugar|jaggery|palm sugar
tatli|Vanilya|Vanilla|(sekerli )?vanilya?|vanilin|vanilla
tatli|Şeker|Sugar|(toz |kesme )?seker(?=$|[ ,(])|((white|granulated|caster|castor|superfine|cane|raw) )*sugar
tatli|Bal|Honey|bal(?=$|[ ,(])|honey
tatli|Pekmez / şurup|Syrup / molasses|pekmez|((maple|corn|golden) )*syrup|molasses|treacle
tatli|Kabartma tozu|Baking powder|kabartma tozu|baking powder
tatli|Karbonat|Baking soda|karbonat|(baking soda|bicarb)
tatli|Maya|Yeast|((kuru|instant|yas) )?maya(?=$|[ ,(])|((active|dry|dried|instant|fresh) )*yeast
tatli|Kakao|Cocoa|kakao|(unsweetened )?cocoa
tatli|Çikolata|Chocolate|((bitter|sutlu|beyaz) )?cikolata|((dark|milk|white|semi.?sweet|bittersweet) )*chocolate
tatli|Jelatin|Gelatin|jelatin|gelatine?
tatli|Ceviz|Walnuts|ceviz(?!i)|((chopped|toasted) )*walnut|pecan
tatli|Antep fıstığı|Pistachios|antep fistigi|pistachio
tatli|Badem|Almonds|badem|((sliced|ground|slivered|blanched) )*almond(?! (extract|milk))
tatli|Fındık|Hazelnuts|findik|hazelnut
tatli|Yer fıstığı|Peanuts|yer fistigi|(roasted )?peanut|groundnut
tatli|Çam fıstığı|Pine nuts|(cam|dolmalik) fistig|pine nut
tatli|Kaju|Cashews|kaju|cashew
tatli|Kuru üzüm|Raisins|(kuru|kus) uzum[u]?|raisin|sultana|currants
tatli|Hurma / kuru meyve|Dates / dried fruit|hurma|kuru (kayisi|incir|erik|meyve)|dates?(?=$|[ ,s])|dried (fruit|apricot|fig)|prune
tatli|Hindistan cevizi|Coconut|hindistan cevizi|((desiccated|shredded|grated|fresh) )*coconut
icecek|Kahve|Coffee|kahve|(espresso|coffee)
icecek|Çay|Tea|(siyah |yesil )?cay(?=$| yaprag)|((black|green) )?tea(?=$|[ ,])
icecek|Şarap|Wine|((beyaz|kirmizi|pirinc) )?sarap|((white|red|dry|cooking|rice|shaoxing) )*wine(?! vinegar)|sake|mirin|sherry
icecek|Likör / içki|Spirits|likor|rom(?=$| )|konyak|(rum|vodka|brandy|bourbon|whiske?y|beer|tequila|gin|liqueur)(?=$|[ ,])`;
  var TAB = S.split("\n").map(function (l, i) { var a = l.split("|"); var tr = a[3], e = a.slice(4).join("|"); /* düzenli ifadelerde | olduğundan yeniden böl */ return { i: i, reyon: a[0], tr: a[1], en: a[2], ham: a.slice(3) }; });
  /* tr ve en kökleri: ilk kapanmamış ayraçta değil, parantez derinliği 0 olan ilk | sınırında ayrılır */
  TAB.forEach(function (o) {
    var h = o.ham.join("|"), d = 0, p = [], c = ""; for (var i = 0; i < h.length; i++) { var k = h[i]; if (k === "(") d++; if (k === ")") d--; if (k === "|" && !d) { p.push(c); c = ""; } else c += k; } p.push(c);
    /* hangi parça hangi dile ait önemli değil: ikisi de aranır */
    o.rx = new RegExp("(?:^|[^a-z])((?:" + p.join(")|(?:") + "))", "i"); delete o.ham;
  });

  /* ölçüler: [ad, tür, çarpan, düzenli ifade] */
  var OL = [
    ["g", "g", 1000, "kg|kilo(gram)?s?"], ["g", "g", 1, "g|gr|gram|grams"], ["g", "g", 453.6, "lbs?|pounds?"], ["g", "g", 28.35, "oz|ounces?"],
    ["ml", "ml", 1, "ml|millilit(er|re)s?"], ["ml", "ml", 1000, "l|lt|litre|liters?|litres?"], ["ml", "ml", 10, "cl"], ["ml", "ml", 29.6, "fl\\.? ?oz|fluid ounces?"], ["ml", "ml", 473, "pints?"], ["ml", "ml", 946, "quarts?|qt"],
    ["bardak", "ml", 200, "su bardagi|bardak"], ["cay", "ml", 100, "cay bardagi|kahve fincani|fincan"], ["yk", "ml", 15, "yemek kasigi|corba kasigi|yk"], ["tk", "ml", 10, "tatli kasigi"], ["ck", "ml", 5, "cay kasigi"],
    ["bardak", "ml", 240, "cups?|c\\."], ["yk", "ml", 15, "tbsp\\.?|tablespoons?|tbs\\.?|tbl\\.?"], ["ck", "ml", 5, "tsp\\.?|teaspoons?"],
    ["dis", "dis", 1, "dis|cloves?(?= (of )?garlic|$)"], ["demet", "demet", 1, "demet|bunch(es)?"], ["dal", "dal", 1, "dal|sprigs?|stalks?|sticks?(?= (of )?(celery|cinnamon))"], ["dilim", "dilim", 1, "dilim|slices?"], ["tutam", "tutam", 1, "tutam|pinch(es)?|dash(es)?"],
    ["paket", "paket", 1, "paket|packets?|packages?|pkgs?|envelopes?|sachets?"], ["kutu", "kutu", 1, "kutu|konserve|cans?|tins?|jars?|boxe?s?"], ["yaprak", "yaprak", 1, "yaprak|leaf|leaves"], ["avuc", "avuc", 1, "avuc|handfuls?"], ["parca", "adet", 1, "parca|pieces?|ea\\.?|knobs?|chunks?"], ["bas", "bas", 1, "bas|heads?"], ["damla", "damla", 1, "damla|drops?"], ["g", "g", 113, "sticks?"], ["adet", "adet", 1, "adet|tane|porsiyon"]
  ].map(function (o) { return { u: o[0], d: o[1], k: o[2], rx: new RegExp("^(?:" + o[3] + ")(?=$|[ ,.(])\\.?\\s*", "i") }; });
  var AD = { dis: ["diş", "clove"], demet: ["demet", "bunch"], dal: ["dal", "sprig"], dilim: ["dilim", "slice"], tutam: ["tutam", "pinch"], paket: ["paket", "packet"], kutu: ["kutu", "can"], yaprak: ["yaprak", "leaf"], avuc: ["avuç", "handful"], bas: ["baş", "head"], damla: ["damla", "drop"], adet: ["adet", ""] };
  var GEREKSIZ = /\b(buyuk|orta|kucuk|boy|iri|ince|kalin|taze|olgun|dogranmis|rendelenmis|kiyilmis|dilimlenmis|haslanmis|sogutulmus|eritilmis|dovulmus|cekilmis|istege bagli|tepeleme|silme|dolusu|large|medium|small|sized?|fresh(ly)?|chopped|diced|minced|sliced|grated|shredded|peeled|crushed|finely|roughly|thinly|coarsely|cooked|dried|ripe|whole|optional|heaping|level|of|the|a|an|about|approx\.?)\b/g;
  var FR = { "½": .5, "¼": .25, "¾": .75, "⅓": 1 / 3, "⅔": 2 / 3, "⅛": .125 };
  function say(t) { t = t.trim().replace(",", "."); var m; if ((m = /^(\d+)\s+(\d+)\/(\d+)$/.exec(t))) return +m[1] + m[2] / m[3]; if ((m = /^(\d+)\/(\d+)$/.exec(t))) return m[1] / m[2]; if ((m = /^(\d+(?:\.\d+)?)\s*([½¼¾⅓⅔⅛])$/.exec(t))) return +m[1] + FR[m[2]]; return FR[t] != null ? FR[t] : parseFloat(t); }
  var N = "(\\d+\\s+\\d+\\/\\d+|\\d+\\/\\d+|\\d+(?:[.,]\\d+)?\\s*[½¼¾⅓⅔⅛]|\\d+(?:[.,]\\d+)?|[½¼¾⅓⅔⅛])";
  var BAS = new RegExp("^" + N + "(?:\\s*(?:–|—|-|ila|to|or|veya)\\s*" + N + ")?\\s*(?:x\\s*)?", "i");

  function parca(ham) {
    var t = ham.replace(/[\p{Extended_Pictographic}️]/gu, "").trim(), q = null, o = null, m;
    var par = /\(\s*(?:about |approx\.? |yaklasik )?(\d+(?:[.,]\d+)?)\s*(kg|g|ml|l)\b[^)]*\)/i.exec(t);
    t = t.replace(/\([^)]*\)/g, " ").replace(/^(yaklaşık|about|approx\.?|approximately|roughly)\s+/i, "").trim();
    if ((m = /^(yarım|half( an?)?|bir|an?|one)\s+/i.exec(t))) { q = /^(yarım|half)/i.test(m[1]) ? .5 : 1; t = t.slice(m[0].length); }
    else if ((m = /^(birkaç|a few|few|several|biraz|some)\s+/i.exec(t))) t = t.slice(m[0].length);
    else if ((m = BAS.exec(t))) { q = m[2] ? Math.max(say(m[1]), say(m[2])) : say(m[1]); t = t.slice(m[0].length); }
    var s = norm(t);
    if (/^(large|medium|small|heaping|level|buyuk|kucuk|orta boy|tepeleme|silme)\s/.test(s)) s = s.replace(/^(large|medium|small|heaping|level|buyuk|kucuk|orta boy|tepeleme|silme)\s+/, "");
    for (var i = 0; i < OL.length; i++) if ((m = OL[i].rx.exec(s)) && (q != null || /^(dis|demet|dal|tutam|yaprak|avuc|damla|dilim)$/.test(OL[i].d))) { o = OL[i]; s = s.slice(m[0].length); if (/^dolusu /.test(s)) s = s.slice(7); break; }
    var mik = null;
    if (q != null) { mik = { d: o ? o.d : "adet", u: o ? o.u : "adet", v: q * (o ? o.k : 1), n: q }; if (par && o && (o.d === "ml" && /g$/i.test(par[2]) || o.d === "g" || o.d === "kutu" || o.d === "paket")) { var bk = { g: 1, kg: 1000, ml: 1, l: 1000 }[par[2].toLowerCase()]; mik = { d: /g$/i.test(par[2]) ? "g" : "ml", u: /g$/i.test(par[2]) ? "g" : "ml", v: say(par[1]) * bk }; } }
    else if (o) mik = { d: o.d, u: o.u, v: 0 };
    /* sözlükte ara: en erken başlayan, eşitse en uzun eşleşme */
    var iyi = null, ib = 1e9, iu = 0; s = s.replace(/^(of|ve|and|or)\s+/, "");
    TAB.forEach(function (x) { var k = x.rx.exec(s); if (!k) return; var b = k.index + k[0].length - k[1].length, u = k[1].length; if (b < ib || (b === ib && u > iu)) { iyi = x; ib = b; iu = u; } });
    var alt = /\b(veya|or|ya da)\b/i.test(ham);
    if (iyi) return { k: "t" + iyi.i, tr: iyi.tr, en: iyi.en, reyon: iyi.reyon, m: mik, ham: ham, alt: alt };
    var ad = t; if (o) { var kel = o ? ham.replace(/\([^)]*\)/g, " ") : t; ad = kel; var mm = BAS.exec(kel.trim()); if (mm) ad = kel.trim().slice(mm[0].length); ad = ad.trim().split(/\s+/); var nn = norm(ad.join(" ")), r = o.rx.exec(nn); if (r) { var sil = r[0].trim().split(/\s+/).length; ad = ad.slice(sil); } ad = ad.join(" "); }
    ad = ad.replace(/^of\s+/i, "").split(/,|;| – | - /)[0].trim() || ham.trim();
    var key = norm(ad).replace(GEREKSIZ, " ").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim().replace(/s$/, "") || norm(ham);
    ad = ad.charAt(0).toLocaleUpperCase("tr") + ad.slice(1);
    return { k: "h" + key, tr: ad, en: ad, reyon: "diger", m: mik, ham: ham, alt: alt };
  }
  function satirlar(t) {
    var s = String(t).trim(), tr = /[çğışöüÇĞİŞÖÜ]|\b(adet|su barda|kaşığ|için|veya|ve)\b/i.test(s) || !/[a-z]{3}/i.test(s);
    s = s.replace(/^[^:,(]{2,34}:\s+/, "").replace(/^(üzeri|servis|kızartmak|şerbet|sosu?|süslemek|hamuru?|iç harcı?|yağlamak|marine|haşlamak|açmak|bağlamak|garnitür|üstü|kaplamak|serpmek)( etmek)?\s+için\s*/i, "");
    if (/,/.test(s) && (tr || !/\d/.test(s) && s.split(",").every(function (x) { return x.trim().split(/\s+/).length <= 3; }) && !/chopped|sliced|diced|minced|peeled|to taste|crushed|grated|beaten|softened|melted|drained|divided/i.test(s))) {
      var d = 0, c = "", l = []; for (var i = 0; i < s.length; i++) { var k = s[i]; if (k === "(") d++; if (k === ")") d--; if (k === "," && !d && !(/\d/.test(s[i - 1] || "") && /\d/.test(s[i + 1] || ""))) { l.push(c); c = ""; } else c += k; } l.push(c);
      return l.map(function (x) { return x.trim(); }).filter(function (x, i) { return x && !(i && /^(for |as needed|to taste|cleaned|juiced|optional|or |ve |divided|plus )/i.test(x)); }).map(parca);
    }
    return [parca(s)];
  }
  function sayi(v) { if (v >= 20) return String(Math.round(v)); if (v >= 10) return String(Math.round(v)); var w = Math.floor(v + .06), f = v - w, G = [[0, ""], [.25, "¼"], [1 / 3, "⅓"], [.5, "½"], [2 / 3, "⅔"], [.75, "¾"], [1, ""]], b = G[0]; G.forEach(function (g) { if (Math.abs(f - g[0]) < Math.abs(f - b[0])) b = g; }); if (b[0] === 1) w++; return (w || !b[1] ? (w || (b[1] ? "" : Math.max(+v.toFixed(1), .1))) : "") + b[1]; }
  function yuvar(v) { return v >= 100 ? Math.round(v / 5) * 5 : Math.round(v); }
  function hacim(v, us) {
    /* aynı ölçüyse olduğu gibi; farklıysa ya da öteki dildeyse bardak/kaşığa çevrilir */
    var b = en() ? 240 : 200;
    if (us.ml) return v >= 1000 ? String(+(v / 1000).toFixed(v % 1000 ? 1 : 0)).replace(".", en() ? "." : ",") + " L" : yuvar(v) + " ml";
    if (us.bardak || us.cay || v >= b * .5) { return sayi(v / b) + " " + T("su bardağı", v / b > 1.1 ? "cups" : "cup"); }
    if (us.yk || us.tk || v >= 15) return sayi(v / 15) + " " + T("yemek kaşığı", "tbsp");
    return sayi(v / 5) + " " + T("çay kaşığı", "tsp");
  }
  function miktar(o) {
    var l = [];
    if (o.d.adet) l.push(sayi(o.d.adet.v) + (T(" adet", "")));
    Object.keys(o.d).forEach(function (k) { if (k === "adet") return; var x = o.d[k]; if (!x.v) { if (!l.length && !o.d.adet) l.push(k === "g" || k === "ml" ? "" : T("birkaç ", "a few ") + T(AD[k][0], AD[k][1])); return; }
      if (k === "g") l.push(x.v >= 1000 ? String(+(x.v / 1000).toFixed(2)).replace(".", en() ? "." : ",") + " kg" : yuvar(x.v) + " g"); else if (k === "ml") l.push(hacim(x.v, x.u)); else l.push(sayi(x.v) + " " + T(AD[k][0], AD[k][1] + (x.v > 1 ? (AD[k][1] === "leaf" ? "" : AD[k][1] === "pinch" || AD[k][1] === "bunch" ? "es" : "s") : "")).replace("leafs", "leaves")); });
    return l.filter(Boolean).join(" + ");
  }
  function dolapta(o) { try { return PANTRY.some(function (p) { return pantry.has(p.id) && norm(p.tr) === norm(o.tr); }); } catch (e) { return false; } }
  /* ham liste -> birleştirilmiş satırlar */
  function birlestir(list) {
    var M = {}, S = [];
    list.forEach(function (x) { satirlar(x.t).forEach(function (p) { if (x.sil && x.sil.indexOf(p.k) >= 0) return;
      var o = M[p.k]; if (!o) { o = M[p.k] = { k: p.k, tr: p.tr, en: p.en, reyon: p.reyon, d: {}, ids: [], rs: [], ham: [], alt: false }; S.push(o); }
      if (o.ids.indexOf(x.id) < 0) o.ids.push(x.id); if (x.r && o.rs.indexOf(x.r) < 0) o.rs.push(x.r); o.ham.push(p.ham); o.alt = o.alt || p.alt;
      if (p.m) { var d = o.d[p.m.d] || (o.d[p.m.d] = { v: 0, u: {} }); d.v += p.m.v; d.u[p.m.u] = 1; }
    }); });
    var bit = {}; list.forEach(function (x) { bit[x.id] = x; });
    S.forEach(function (o) { o.al = o.ids.every(function (i) { var x = bit[i]; return (x.dk && x.dk.indexOf(o.k) >= 0) || x.d; }); if (o.reyon !== "ev" && dolapta(o)) o.reyon = "ev"; o.mk = miktar(o); });
    return S;
  }
  function anahtar(x) { return satirlar(x.t).map(function (p) { return p.k; }); }
  function tikle(list, o, on) { list.forEach(function (x) { if (o.ids.indexOf(x.id) < 0) return; var a = anahtar(x), d = x.d ? a.slice() : (x.dk || []); d = d.filter(function (k) { return k !== o.k; }); if (on) d.push(o.k); x.dk = d; x.d = a.every(function (k) { return d.indexOf(k) >= 0 || (x.sil && x.sil.indexOf(k) >= 0); }); }); return list; }
  function sil(list, o) { return list.filter(function (x) { if (o.ids.indexOf(x.id) < 0) return true; var a = anahtar(x); x.sil = (x.sil || []).concat(o.k); return !a.every(function (k) { return x.sil.indexOf(k) >= 0; }); }); }
  /* adım metninde geçen malzeme satırları (Türkçe ekler hesaba katılır) */
  var EK = "(?=$|[^a-z]|(?:y?[ui]|[ae]|l[ae]|n?[ui]n|y[ae]|yl[ae]|[dt][ae]n?|l[ae]r[a-z]*|s?)(?:$|[^a-z]))", GX = {};
  function gx(x) { return GX[x.i] || (GX[x.i] = new RegExp(x.rx.source.split("(?=$|[ ,(])").join(EK).split("(?=$| )").join(EK).split("(?=$|[ ,])").join(EK), "i")); }
  var BASLAR = /\b(yag|biber|sogan|peynir|mercimek|fasulye|seker|sirke|sut|krema|salca|et|kiyma|ceviz|findik|un|pirinc|oil|pepper|onion|cheese|lentil|bean|sugar|vinegar|milk|cream|stock|broth|meat|flour|rice|noodle|sauce|butter|chicken|pork|beef|fish|shrimp|nut)/g;
  function gecenler(satir, adim, goster) {
    var s = norm(adim).replace(/(sarimsa|ispana|ekme|yapra|kaba|cice|borul|yufk)g/g, "$1k").replace(/\byumusa[gk]/g, " ").replace(/su bardag|cay bardag|cay kasig|yemek kasig/g, " "), alin = {};
    satir.forEach(function (l, i) { satirlar(l).forEach(function (p) {
      if (p.k[0] === "t") { if (gx(TAB[+p.k.slice(1)]).test(s)) alin[i] = 2; }
      else { var k = p.k.slice(1).split(" ").filter(function (w) { return w.length > 3; }); if (k.length && k.some(function (w) { return s.indexOf(w.slice(0, Math.max(4, w.length - 2))) >= 0; })) alin[i] = 2; }
    }); });
    /* "yağı kızdır", "biberleri ekle" gibi kısa adlar: o adla biten ve henüz eşleşmeyen satırlar */
    var b = {}, m; BASLAR.lastIndex = 0; while ((m = BASLAR.exec(s))) b[m[1]] = 1;
    Object.keys(b).forEach(function (k) { var a = satir.map(function (l, i) { return new RegExp("(^|[^a-z]|(?:zeytin|tere|susam))" + k + "(?=$|[^a-z]|i|u|l|s)").test(norm(l)) && !(k === "biber" && /(kara|pul|toz|kirmizi) ?biber/.test(norm(l))) ? i : -1; }).filter(function (i) { return i >= 0; }); if (a.length && !a.some(function (i) { return alin[i]; }) && a.length <= 3) a.forEach(function (i) { alin[i] = 1; }); });
    return (goster || satir).filter(function (_, i) { return alin[i]; });
  }
  window.AkilliListe = { gecenler: gecenler, tikle: tikle, sil: sil, birlestir: birlestir, satirlar: satirlar, REYON: REYON, SIRA: SIRA, ad: function (o) { return T(o.tr, o.en); }, reyonAd: function (k) { return T(REYON[k][0], REYON[k][1]); } };
})();
