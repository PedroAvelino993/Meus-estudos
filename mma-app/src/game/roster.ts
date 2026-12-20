// Elenco real do UFC: campeão e top 15 de cada categoria masculina (rankings oficiais de
// 15/12/2026, via Wikipédia) e lendas no auge da carreira. Cartel e idade são os reais no
// início do jogo (2027); atributos e visual são uma interpretação do jogo (arte estilizada).
import { bodyScaleForDivision, DEFAULT_APPEARANCE, KIT_COLORS, type Appearance, type BodyType } from "../art/appearance";
import type { Attrs, Style } from "../fight/engine";
import { clamp, genAttrs, rng } from "./gen";
import type { Fighter } from "./types";

export interface RealDef {
  id: string;
  first: string;
  last: string;
  nick: string;
  country: string;
  age: number;
  style: Style;
  rec: [number, number, number];
  /** posição em cada categoria: 0 = campeão, 1–15 = ranking, -1 = lenda convidada */
  ranks: { div: number; rank: number }[];
  level: number | null; // nível fixo (senão vem da posição no ranking)
  extra: Partial<Attrs>;
  chin: number;
  pop: number | null;
  streak: number | null; // vitórias seguidas
  titleDefs: number; // defesas de cinturão (campeões)
  trash: boolean;
  legend: boolean;
  look: { skin: number; hair: number; beard: number; hairColor: number; body: BodyType; tattoos: string[] };
}

const BODY: Record<string, BodyType> = { m: "magro", a: "atletico", u: "musculoso", p: "pesado" };

// id|nome|sobrenome|apelido|país|idade|estilo|cartel|categoria:posição|pele.cabelo.barba.corCabelo.corpo|opções
// opções: lv=nível ch=queixo pop=popularidade t=provocador tat=tatuagens ex=atributo:bônus
// ws=vitórias seguidas def=defesas de cinturão
const DATA = [
  "r-khabib-nurmagomedov|Khabib|Nurmagomedov|The Eagle|RU|31|sambo|29-0-0|3:L|1.1.3.0.a|lv=91 ex=wrestling:14,quedas:14,resistencia:10,forca:8 ch=86 pop=96",
  "r-conor-mcgregor|Conor|McGregor|The Notorious|IE|28|trocador|22-6-0|2:L,3:L|0.10.3.3.a|lv=87 ex=potencia:12,precisao:12,velocidade:6,wrestling:-6 ch=66 tat=peito+braco t pop=98",
  "r-jose-aldo|José|Aldo|Junior|BR|28|muaythai|32-8-0|2:L|4.1.1.0.a|lv=88 ex=muayThai:10,defQuedas:14,defesa:8 ch=78 pop=86",
  "r-georges-st-pierre|Georges|St-Pierre|Rush|CA|30|completo|26-2-0|4:L|0.1.0.1.u|lv=90 ex=quedas:12,resistencia:10,precisao:6 ch=74 pop=92",
  "r-anderson-silva|Anderson|Silva|Spider|BR|33|muaythai|34-11-0|5:L|6.8.4.0.m|lv=90 ex=defesa:16,precisao:14,velocidade:8,wrestling:-8 ch=74 pop=94",
  "r-jon-jones|Jon|Jones|Bones|US|31|completo|28-1-0|6:L|6.1.2.0.m|lv=93 ex=wrestling:8,precisao:10,velocidade:6 ch=86 tat=costela pop=95",
  "r-daniel-cormier|Daniel|Cormier|DC|US|34|wrestler|22-3-0|7:L,6:L|6.8.2.0.p|lv=88 ex=wrestling:16,quedas:10 ch=82 pop=86",
  "r-stipe-miocic|Stipe|Miocic||US|32|boxeador|20-5-0|7:L|0.8.1.2.u|lv=86 ex=resistencia:8 ch=80 pop=80",
  "r-demetrious-johnson|Demetrious|Johnson|Mighty Mouse|US|31|completo|32-4-1|0:L|6.1.0.0.m|lv=90 ex=velocidade:14,resistencia:12 ch=80 pop=84",
  "r-dominick-cruz|Dominick|Cruz|The Dominator|US|28|completo|24-4-0|1:L|0.1.1.1.a|lv=86 ex=velocidade:12,defesa:12 ch=74 pop=80",
  "r-ciryl-gane|Ciryl|Gane|Bon Gamin|FR|36|kickboxer|15-2-0|7:0|6.1.2.0.a|lv=87 ex=velocidade:10,kickboxing:6 pop=80 ws=2 def=1",
  "r-tom-aspinall|Tom|Aspinall||EN|33|completo|15-3-0|7:1|0.8.3.2.u|lv=88 ex=velocidade:10,boxe:6 pop=84 ws=0",
  "r-alexander-volkov|Alexander|Volkov|Drago|RU|38|kickboxer|41-11-0|7:2|0.1.1.2.m|ws=3",
  "r-alex-pereira|Alex|Pereira|Poatan|BR|39|kickboxer|14-4-0|7:3,6:4|4.1.0.0.a|lv=88 ex=potencia:18,kickboxing:8,jiujitsu:-8 tat=braco+peito ch=82 pop=94 ws=1",
  "r-josh-hokit|Josh|Hokit||US|29|wrestler|10-1-0|7:4|0.2.3.2.u|ws=0",
  "r-sergei-pavlovich|Sergei|Pavlovich||RU|34|trocador|21-4-0|7:5|0.1.1.2.p|ex=potencia:12 ws=0",
  "r-curtis-blaydes|Curtis|Blaydes|Razor|US|35|wrestler|20-6-0|7:6|6.1.2.0.u|ws=1",
  "r-johnny-walker|Johnny|Walker||BR|34|muaythai|24-10-0|7:7|5.2.1.0.m|tat=braco ws=2",
  "r-rizvan-kuniev|Rizvan|Kuniev||RU|34|sambo|14-4-1|7:8|1.1.3.0.p|ws=0",
  "r-waldo-cortes-acosta|Waldo|Cortes-Acosta|Salsa Boy|DO|35|boxeador|17-5-0|7:9|5.4.2.0.p|ws=0",
  "r-vitor-petrino|Vitor|Petrino||BR|29|wrestler|15-2-0|7:10|3.2.1.1.u|ws=4",
  "r-serghei-spivac|Serghei|Spivac|Polar Bear|MD|31|wrestler|18-7-0|7:11|0.1.3.2.p|ws=0",
  "r-ante-delija|Ante|Delija|Walking Trouble|HR|36|completo|26-8-0|7:12|0.8.3.1.p|ws=0",
  "r-valter-walker|Valter|Walker||BR|29|bjj|16-1-0|7:13|5.1.1.0.u|ws=5",
  "r-tyrell-fortune|Tyrell|Fortune||US|36|wrestler|18-4-0|7:14|6.1.2.0.p|ws=0",
  "r-derrick-lewis|Derrick|Lewis|The Black Beast|US|41|trocador|29-14-0|7:15|7.8.3.0.p|ex=potencia:20,resistencia:-10 ch=84 pop=70 ws=0",
  "r-carlos-ulberg|Carlos|Ulberg|Black Jag|NZ|36|kickboxer|14-1-0|6:0|4.4.1.0.a|lv=86 tat=braco pop=72 ws=10 def=0",
  "r-magomed-ankalaev|Magomed|Ankalaev||RU|34|completo|21-2-1|6:1|1.1.3.0.u|ex=defQuedas:10 ws=1",
  "r-navajo-stirling|Navajo|Stirling||NZ|29|kickboxer|12-0-0|6:2|4.2.1.0.a|ws=12",
  "r-jiri-prochazka|Jiří|Procházka||CZ|34|trocador|32-7-1|6:3|0.6.2.2.m|ex=potencia:10,defesa:-8 tat=braco pop=76 ws=0",
  "r-khalil-rountree-jr|Khalil|Rountree Jr.|The War Horse|US|36|muaythai|14-7-0|6:5|6.8.3.0.u|tat=braco+peito ws=0",
  "r-dominick-reyes|Dominick|Reyes|The Devastator|US|37|kickboxer|17-5-0|6:6|3.2.1.0.a|ws=2",
  "r-paulo-costa|Paulo|Costa|Borrachinha|BR|35|trocador|16-4-0|6:7|3.1.1.0.u|ex=forca:10 t pop=72 ws=2",
  "r-bogdan-guskov|Bogdan|Guskov|Hitman|UZ|34|boxeador|18-4-1|6:8|1.1.1.1.a|ex=potencia:10 ws=0",
  "r-azamat-murzakanov|Azamat|Murzakanov||RU|37|trocador|16-2-0|6:9|1.1.2.0.u|ws=0",
  "r-robert-whittaker|Robert|Whittaker|The Reaper|AU|36|boxeador|27-9-0|6:10|2.4.1.0.a|ex=velocidade:8 pop=72 ws=1",
  "r-jan-blachowicz|Jan|Błachowicz||PL|43|kickboxer|29-12-2|6:11|0.1.3.3.a|ws=0",
  "r-abdul-rakhman-yakhyaev|Abdul-Rakhman|Yakhyaev||TR|25|wrestler|11-0-0|6:12|1.1.3.0.u|ws=11",
  "r-alonzo-menifield|Alonzo|Menifield|Atomic|US|39|trocador|19-6-1|6:13|6.1.2.0.u|ws=2",
  "r-reinier-de-ridder|Reinier|de Ridder|The Dutch Knight|NL|36|bjj|22-4-0|6:14|0.1.0.2.m|ws=1",
  "r-nikita-krylov|Nikita|Krylov|The Miner|RU|34|completo|31-13-0|6:15|0.1.3.5.a|ws=0",
  "r-sean-strickland|Sean|Strickland|Tarzan|US|35|boxeador|31-7-0|5:0|0.1.1.3.a|lv=86 ex=resistencia:10 ch=82 t pop=80 ws=2 def=0",
  "r-khamzat-chimaev|Khamzat|Chimaev|Borz|AE|32|wrestler|15-1-0|5:1|1.1.3.0.u|lv=87 ex=quedas:10,forca:10 pop=86 ws=0",
  "r-dricus-du-plessis|Dricus|du Plessis|Stillknocks|ZA|32|completo|24-3-0|5:2|0.1.2.2.u|ex=resistencia:10 pop=80 ws=1",
  "r-nassourdine-imavov|Nassourdine|Imavov||FR|31|kickboxer|17-4-0|5:3|1.1.2.0.a|ws=5",
  "r-brendan-allen|Brendan|Allen|All In|US|31|bjj|28-7-0|5:4|0.2.2.3.a|ws=4",
  "r-caio-borralho|Caio|Borralho|The Natural|BR|33|completo|19-2-0|5:5|3.1.2.0.a|ws=2",
  "r-joe-pyfer|Joe|Pyfer|Bodybagz|US|30|trocador|16-3-0|5:6|0.1.2.3.u|ws=4",
  "r-gregory-rodrigues|Gregory|Rodrigues|Robocop|BR|34|trocador|20-6-0|5:7|4.1.1.0.u|ws=4",
  "r-anthony-hernandez|Anthony|Hernandez|Fluffy|US|33|wrestler|15-4-0|5:8|3.4.2.0.a|ws=0",
  "r-christian-leroy-duncan|Christian|Leroy Duncan||EN|31|kickboxer|15-3-0|5:9|6.5.1.0.a|ws=0",
  "r-roman-kopylov|Roman|Kopylov||RU|34|kickboxer|17-5-0|5:10|0.1.0.2.a|ws=3",
  "r-ikram-aliskerov|Ikram|Aliskerov||RU|34|sambo|19-2-0|5:11|1.1.3.0.a|ws=4",
  "r-abusupiyan-magomedov|Abusupiyan|Magomedov||DE|36|kickboxer|30-7-1|5:12|1.8.3.0.a|ws=2",
  "r-israel-adesanya|Israel|Adesanya|The Last Stylebender|NG|37|kickboxer|24-7-0|5:13|6.5.0.0.m|ex=defesa:10,precisao:8,wrestling:-6 tat=peito+braco pop=88 ws=0",
  "r-bo-nickal|Bo|Nickal||US|30|wrestler|9-1-0|5:14|0.2.0.3.a|ex=quedas:10 ws=2",
  "r-sharabutdin-magomedov|Sharabutdin|Magomedov|Shara Bullet|RU|32|kickboxer|18-1-0|5:15|1.1.1.0.a|ws=2",
  "r-islam-makhachev|Islam|Makhachev||RU|35|sambo|29-1-0|4:0|1.1.3.0.a|lv=91 ex=wrestling:12,quedas:12,finalizacoes:10,boxe:4 ch=84 pop=90 ws=17 def=1",
  "r-ian-machado-garry|Ian|Machado Garry|The Future|IE|29|kickboxer|18-2-0|4:1|0.2.1.3.a|pop=72 ws=1",
  "r-carlos-prates|Carlos|Prates|The Nightmare|BR|33|muaythai|24-7-0|4:2|3.1.1.0.m|ex=potencia:10 tat=braco+peito ws=3",
  "r-michael-morales|Michael|Morales||EC|27|trocador|19-0-0|4:3|3.4.1.0.a|ws=19",
  "r-jack-della-maddalena|Jack|Della Maddalena||AU|30|boxeador|18-4-0|4:4|0.2.2.4.a|tat=braco ws=0",
  "r-gabriel-bonfim|Gabriel|Bonfim|Marretinha|BR|29|bjj|20-1-0|4:5|3.1.1.0.a|ws=5",
  "r-sean-brady|Sean|Brady||US|34|bjj|19-2-0|4:6|0.1.2.2.a|ws=1",
  "r-belal-muhammad|Belal|Muhammad|Remember the Name|US|38|wrestler|24-6-0|4:7|2.1.3.0.a|ex=resistencia:12 ws=0",
  "r-leon-edwards|Leon|Edwards|Rocky|EN|35|kickboxer|22-6-0|4:8|6.1.2.0.a|ws=0",
  "r-mike-malott|Mike|Malott|Proper|CA|35|completo|15-2-1|4:9|0.2.0.2.a|ws=5",
  "r-kamaru-usman|Kamaru|Usman|The Nigerian Nightmare|NG|39|wrestler|21-5-0|4:10|7.8.2.0.u|ex=forca:10,resistencia:8 pop=76 ws=0",
  "r-uros-medic|Uroš|Medić|The Doctor|RS|33|trocador|14-3-1|4:11|0.1.2.2.a|ws=0",
  "r-yaroslav-amosov|Yaroslav|Amosov||UA|33|sambo|30-2-0|4:12|0.1.0.2.a|ws=0",
  "r-joaquin-buckley|Joaquin|Buckley|New Mansa|US|32|trocador|21-9-0|4:13|6.1.2.0.u|ex=potencia:12 ws=0",
  "r-kevin-holland|Kevin|Holland|Trailblazer|US|34|kickboxer|29-15-1|4:14|6.4.1.0.m|t ws=0",
  "r-daniel-rodriguez|Daniel|Rodriguez|D-Rod|US|40|boxeador|20-6-0|4:15|3.1.2.0.a|tat=braco ws=0",
  "r-justin-gaethje|Justin|Gaethje|The Highlight|US|38|trocador|28-5-0|3:0|0.1.0.2.u|lv=87 ex=potencia:12,resistencia:6,defesa:-8 ch=82 pop=86 ws=3 def=0",
  "r-ilia-topuria|Ilia|Topuria|El Matador|GE|29|completo|17-1-0|3:1|1.2.2.0.a|lv=89 ex=boxe:12,potencia:10 tat=peito ch=82 pop=92 ws=0",
  "r-arman-tsarukyan|Arman|Tsarukyan|Ahalkalakets|AM|30|wrestler|24-3-0|3:2|1.1.2.0.a|lv=86 ws=6",
  "r-charles-oliveira|Charles|Oliveira|do Bronx|BR|37|bjj|37-12-0|3:3|3.1.2.0.a|lv=85 ex=finalizacoes:14,muayThai:6 tat=costela+antebraco ch=66 pop=88 ws=0",
  "r-diego-lopes|Diego|Lopes||BR|32|completo|29-8-0|3:4,2:2|3.1.2.0.a|tat=braco pop=74 ws=2",
  "r-paddy-pimblett|Paddy|Pimblett|The Baddy|EN|31|bjj|24-4-0|3:5|0.2.1.5.a|t pop=84 ws=1",
  "r-max-holloway|Max|Holloway|Blessed|US|35|boxeador|28-9-0|3:6|4.4.2.0.a|lv=85 ex=resistencia:16,boxe:8,precisao:8 ch=94 tat=ombro pop=88 ws=1",
  "r-benoit-saint-denis|Benoît|Saint Denis|God of War|FR|31|completo|17-4-0|3:7|0.1.3.2.u|ws=0",
  "r-quillan-salkilld|Quillan|Salkilld||AU|27|bjj|13-1-0|3:8|0.2.0.2.a|ws=13",
  "r-mauricio-ruffy|Maurício|Ruffy||BR|30|trocador|14-3-0|3:9|3.2.1.0.a|tat=braco ws=0",
  "r-salahdine-parnasse|Salahdine|Parnasse||FR|29|boxeador|24-2-0|3:10|2.1.1.0.a|ws=6",
  "r-mateusz-gamrot|Mateusz|Gamrot|Gamer|PL|36|wrestler|26-5-0|3:11|0.1.1.2.a|ws=0",
  "r-tom-nolan|Tom|Nolan||AU|26|kickboxer|12-1-0|3:12|0.2.0.3.m|ws=6",
  "r-rafael-fiziev|Rafael|Fiziev|Ataman|AZ|33|muaythai|14-5-0|3:13|1.1.1.0.a|ws=1",
  "r-dan-hooker|Dan|Hooker|The Hangman|NZ|36|kickboxer|25-15-0|3:14|2.1.2.1.m|ws=1",
  "r-renato-moicano|Renato|Moicano|Money|BR|37|bjj|21-8-1|3:15|3.1.2.0.a|t ws=0",
  "r-alexander-volkanovski|Alexander|Volkanovski|The Great|AU|38|completo|29-4-0|2:0|1.1.1.1.u|lv=88 ex=resistencia:10,precisao:6 ch=80 pop=86 ws=3 def=2",
  "r-movsar-evloev|Movsar|Evloev||RU|32|wrestler|20-1-0|2:1|1.1.3.0.a|ws=0",
  "r-lerone-murphy|Lerone|Murphy|The Miracle|EN|35|completo|17-1-1|2:3|6.1.2.0.a|ws=0",
  "r-jean-silva|Jean|Silva|Lord|BR|30|trocador|18-3-0|2:4|3.1.1.0.a|t tat=braco+peito ws=2",
  "r-kevin-vallejos|Kevin|Vallejos||AR|25|trocador|19-1-0|2:5|2.2.0.1.a|ws=8",
  "r-aljamain-sterling|Aljamain|Sterling|Funk Master|US|37|bjj|26-6-0|2:6|6.5.2.0.m|ws=0",
  "r-arnold-allen|Arnold|Allen|Almighty|EN|32|boxeador|21-4-0|2:7|0.2.1.2.a|ws=1",
  "r-yair-rodriguez|Yair|Rodríguez|El Pantera|MX|34|kickboxer|20-5-0|2:8|3.1.0.0.m|ws=1",
  "r-youssef-zalal|Youssef|Zalal|The Moroccan Devil|MA|30|completo|18-6-1|2:9|2.4.1.0.a|ws=0",
  "r-steve-garcia|Steve|Garcia|Mean Machine|US|34|trocador|19-6-0|2:10|2.1.2.0.a|ws=0",
  "r-aaron-pico|Aaron|Pico||US|30|wrestler|15-5-0|2:11|2.1.0.0.a|ws=2",
  "r-patricio-pitbull|Patrício|Pitbull||BR|39|completo|38-9-0|2:12|3.1.1.0.a|ws=1",
  "r-pat-sabatini|Pat|Sabatini||US|36|bjj|22-5-0|2:13|0.1.3.2.a|ws=4",
  "r-david-onama|David|Onama||UG|32|trocador|14-3-0|2:14|7.1.1.0.a|ws=0",
  "r-josh-emmett|Josh|Emmett||US|41|trocador|19-7-0|2:15|0.1.2.3.u|ws=0",
  "r-petr-yan|Petr|Yan|No Mercy|RU|33|boxeador|21-5-0|1:0|1.1.0.0.a|lv=87 ex=boxe:10,resistencia:8 pop=80 ws=5 def=1",
  "r-merab-dvalishvili|Merab|Dvalishvili|The Machine|GE|35|wrestler|21-6-0|1:1|1.8.3.0.a|lv=87 ex=resistencia:18,quedas:12 pop=84 ws=0",
  "r-sean-o-malley|Sean|O'Malley|Suga|US|32|kickboxer|20-3-0|1:2|0.2.0.6.m|t tat=braco+peito+costela pop=88 ws=2",
  "r-song-yadong|Song|Yadong|Kung Fu Monkey|CN|29|boxeador|24-9-1|1:3|1.2.0.0.a|ws=2",
  "r-umar-nurmagomedov|Umar|Nurmagomedov||RU|30|sambo|20-2-0|1:4|1.1.2.0.a|ws=0",
  "r-mario-bautista|Mario|Bautista||US|33|completo|18-3-0|1:5|3.1.1.0.a|ws=2",
  "r-cory-sandhagen|Cory|Sandhagen|Sandman|US|34|kickboxer|18-7-0|1:6|0.2.1.2.m|ws=0",
  "r-payton-talbott|Payton|Talbott||US|28|kickboxer|12-1-0|1:7|0.10.0.3.m|ws=3",
  "r-david-martinez|David|Martínez||MX|28|trocador|15-1-0|1:8|3.1.1.0.a|ws=11",
  "r-aiemann-zahabi|Aiemann|Zahabi||CA|39|boxeador|14-3-0|1:9|1.1.2.0.a|ws=0",
  "r-raul-rosas-jr|Raul|Rosas Jr.|El Niño Problema|MX|22|wrestler|13-1-0|1:10|3.2.0.0.m|ws=6",
  "r-marlon-vera|Marlon|Vera|Chito|EC|34|muaythai|24-12-1|1:11|4.1.2.0.a|ws=1",
  "r-deiveson-figueiredo|Deiveson|Figueiredo|Deus da Guerra|BR|39|trocador|25-8-1|1:12|4.1.1.0.a|ws=0",
  "r-marcus-mcghee|Marcus|McGhee||US|36|trocador|12-2-0|1:12|6.1.2.0.a|ws=2",
  "r-raoni-barcelos|Raoni|Barcelos||BR|39|wrestler|22-6-0|1:14|3.1.1.0.u|ws=0",
  "r-bryce-mitchell|Bryce|Mitchell|Thug Nasty|US|32|bjj|19-3-0|1:15|0.2.3.3.a|ws=2",
  "r-joshua-van|Joshua|Van|The Fearless|MM|25|boxeador|18-2-0|0:0|2.2.0.0.a|lv=86 pop=74 ws=8 def=2",
  "r-manel-kape|Manel|Kape|Starboy|PT|33|kickboxer|23-7-0|0:1|5.2.1.0.a|t ws=4",
  "r-alexandre-pantoja|Alexandre|Pantoja|The Cannibal|BR|36|bjj|30-7-0|0:2|3.1.1.0.a|ex=finalizacoes:8 tat=braco pop=72 ws=0",
  "r-brandon-royval|Brandon|Royval|Raw Dawg|US|34|bjj|18-9-0|0:3|0.1.2.2.a|ws=1",
  "r-tatsuro-taira|Tatsuro|Taira||JP|26|completo|18-2-0|0:4|1.2.0.0.a|ws=0",
  "r-kyoji-horiguchi|Kyoji|Horiguchi||JP|36|kickboxer|37-6-0|0:5|1.1.0.0.a|ws=1",
  "r-lone-er-kavanagh|Lone'er|Kavanagh||EN|27|boxeador|11-2-0|0:6|2.2.0.0.a|ws=1",
  "r-brandon-moreno|Brandon|Moreno|The Assassin Baby|MX|33|completo|25-10-2|0:7|3.4.1.0.a|pop=70 ws=2",
  "r-asu-almabayev|Asu|Almabayev|Zulfikar|KZ|32|wrestler|24-4-0|0:8|1.1.2.0.a|ws=0",
  "r-amir-albazi|Amir|Albazi|The Prince|IQ|33|bjj|18-3-0|0:9|2.1.2.0.a|ws=1",
  "r-ramazan-temirov|Ramazan|Temirov||UZ|29|trocador|20-4-0|0:10|1.1.2.0.a|ws=0",
  "r-tim-elliott|Tim|Elliott||US|40|wrestler|22-14-1|0:11|0.1.2.2.a|ws=1",
  "r-steve-erceg|Steve|Erceg|AstroBoy|AU|31|boxeador|14-5-0|0:12|0.2.1.2.a|ws=0",
  "r-su-mudaerji|Su|Mudaerji|The Tibetan Eagle|CN|30|kickboxer|20-7-0|0:13|2.1.0.0.a|ws=1",
  "r-tagir-ulanbekov|Tagir|Ulanbekov||RU|35|sambo|17-3-0|0:14|1.1.3.0.a|ws=0",
  "r-alex-perez|Alex|Perez||US|34|completo|26-11-0|0:15|3.1.1.0.a|ws=0",
];

function parse(line: string): RealDef {
  const [id, first, last, nick, country, age, style, rec, ranks, look, opts] = line.split("|");
  const [skin, hair, beard, hairColor, body] = look.split(".");
  const o: Record<string, string> = {};
  for (const t of opts.split(" ").filter(Boolean)) {
    const [k, v = "1"] = t.split("=");
    o[k] = v;
  }
  const extra: Partial<Attrs> = {};
  if (o.ex) for (const p of o.ex.split(",")) {
    const [k, v] = p.split(":");
    extra[k as keyof Attrs] = Number(v);
  }
  const r = rec.split("-").map(Number);
  const rk = ranks.split(",").map((x) => {
    const [d, p] = x.split(":");
    return { div: Number(d), rank: p === "L" ? -1 : Number(p) };
  });
  return {
    id,
    first,
    last,
    nick,
    country,
    age: Number(age),
    style: style as Style,
    rec: [r[0], r[1], r[2] ?? 0],
    ranks: rk,
    level: o.lv ? Number(o.lv) : null,
    extra,
    chin: o.ch ? Number(o.ch) : 72,
    pop: o.pop ? Number(o.pop) : null,
    streak: o.ws ? Number(o.ws) : null,
    titleDefs: o.def ? Number(o.def) : 0,
    trash: "t" in o,
    legend: rk.some((x) => x.rank < 0),
    look: { skin: Number(skin), hair: Number(hair), beard: Number(beard), hairColor: Number(hairColor), body: BODY[body] ?? "atletico", tattoos: o.tat ? o.tat.split("+") : [] },
  };
}

export const ROSTER: RealDef[] = DATA.map(parse);
export const realById = (id: string) => ROSTER.find((d) => d.id === id);

/** Lutadores reais de uma categoria, na ordem: campeão, ranking e lendas. */
export function rosterFor(div: number): { def: RealDef; rank: number }[] {
  const out: { def: RealDef; rank: number }[] = [];
  for (const def of ROSTER) for (const r of def.ranks) if (r.div === div) out.push({ def, rank: r.rank });
  return out.sort((a, b) => (a.rank < 0 ? 99 : a.rank) - (b.rank < 0 ? 99 : b.rank));
}

const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
};

export function realAppearance(d: RealDef, div: number): Appearance {
  const h = hash(d.id);
  const sc = bodyScaleForDivision(div);
  const base = KIT_COLORS[h % KIT_COLORS.length];
  let acc = KIT_COLORS[(h >>> 5) % KIT_COLORS.length];
  if (acc === base) acc = base === "#111318" ? "#f2b705" : "#111318";
  const grappler = d.style === "wrestler" || d.style === "sambo" || d.style === "bjj";
  return {
    ...DEFAULT_APPEARANCE,
    skin: d.look.skin,
    hair: d.look.hair,
    beard: d.look.beard,
    hairColor: d.look.hairColor,
    beardColor: d.look.hairColor,
    body: d.look.body,
    tattoos: d.look.tattoos,
    height: sc.height,
    bulk: sc.bulk * (d.look.body === "pesado" ? 1.04 : d.look.body === "magro" ? 0.95 : 1),
    face: (h >>> 9) % 5,
    nose: d.style === "boxeador" || d.style === "trocador" ? 3 : (h >>> 12) % 5,
    eyes: (h >>> 15) % 4,
    brows: (h >>> 18) % 3,
    cauliflower: grappler,
    shortBase: base,
    shortAccent: acc,
    shortPattern: (h >>> 21) % 4 === 0 ? 2 : [0, 1, 1, 3, 5, 6, 7][(h >>> 23) % 7],
    flag: d.country,
    gloves: "#141414",
    walkout: { kind: (h >>> 26) % 2 ? "moletom" : "camiseta", color: base },
    logos: [],
  };
}

/** Nível médio de atributos conforme a posição no ranking real. */
export const levelFor = (d: RealDef, rank: number) => d.level ?? (rank === 0 ? 87 : 85.5 - (Math.max(1, rank) - 1) * 0.75);

export function realFighter(d: RealDef, div: number, org = "zen"): Fighter {
  const rank = d.ranks.find((r) => r.div === div)?.rank ?? 15;
  const level = levelFor(d, rank);
  const r = rng(hash(d.id) % 1e9);
  const attrs = genAttrs(r, d.style, level, d.extra);
  const [w, l, dr] = d.rec;
  const striker = d.style === "trocador" || d.style === "kickboxer" || d.style === "muaythai" || d.style === "boxeador";
  const ko = Math.round(w * (striker ? 0.55 : d.style === "completo" ? 0.35 : 0.22));
  const sub = Math.min(w - ko, Math.round(w * (d.style === "bjj" ? 0.55 : d.style === "sambo" ? 0.35 : 0.12)));
  const pop = d.pop ?? (d.legend ? 80 : clamp(Math.round(68 - Math.max(0, rank) * 2 + (d.trash ? 8 : 0)), 30, 80));
  return {
    id: d.id,
    first: d.first,
    last: d.last,
    nick: d.nick,
    country: d.country,
    age: d.age,
    div,
    style: d.style,
    attrs,
    chin: d.chin,
    potential: level + (d.age < 26 ? 6 : d.age < 30 ? 3 : 1),
    appSeed: 0,
    app: realAppearance(d, div),
    rec: { w, l, d: dr, ko, sub, dec: Math.max(0, w - ko - sub) },
    org,
    // a ordem inicial respeita o ranking real; as lendas entram como desafiantes
    rating: d.legend ? 1000 + (level - 50) * 14 + 120 : 1700 - Math.max(0, rank) * 12,
    pop,
    streak: d.streak ?? (d.legend ? 3 : Math.floor(r() * 3)),
    lastWeek: -2 - Math.floor(r() * 12),
    injury: 0,
    legend: d.legend || undefined,
    real: true,
    trash: d.trash || undefined,
    log: [],
  };
}

// Demais lutadores do elenco atual do UFC (fora do top 15), do mais ao menos experiente.
// Eles ocupam as ligas menores do jogo. categoria|nome|sobrenome|apelido|país|idade|cartel
const LOWER = [
  "0|André|Lima|Mascote|BR|27|12-1-0",
  "0|Kai|Kara-France|Don't Blink|NZ|33|25-12-0",
  "0|Ronaldo|Rodríguez|Lazy Boy|MX|27|17-3-0",
  "0|Imanol|Rodríguez|Himan|MX|27|8-0-0",
  "0|Édgar|Cháirez|Pitbull|MX|30|14-7-0",
  "0|Park|Hyun-sung|Peace of Mind|KR|31|10-2-0",
  "0|Charles|Johnson|InnerG|US|35|20-10-0",
  "0|Joseph|Morales|Bopo|US|32|14-3-0",
  "0|Cody|Durden||US|35|19-11-1",
  "0|Bruno Gustavo da|Silva|Bulldog|BR|36|15-10-2",
  "0|Ode'|Osbourne|The Oddity|JM|34|13-10-0",
  "1|Montel|Jackson|Quik|US|34|16-4-0",
  "1|Chris|Gutiérrez|El Guapo|US|35|22-8-2",
  "1|Adrian|Yañez||US|33|18-6-1",
  "1|Victor|Henry|La Mangosta|US|39|25-7-0",
  "1|Abdul|Hussein|Abba|FI|29|17-2-0",
  "1|Said|Nurmagomedov||RU|34|18-5-0",
  "1|Ricky|Simón||US|34|22-8-1",
  "1|Rob|Font||US|39|22-10-0",
  "1|Alateng|Heili||CN|35|18-11-2",
  "1|Colby|Thicknesse|Slickness|AU|27|10-1-0",
  "1|Santiago|Luna|Border Boy|MX|22|9-1-0",
  "1|Rinya|Nakamura|Hybrid|JP|31|10-2-0",
  "1|Kai|Asakura||JP|33|23-6-0",
  "1|Cristian|Quiñónez|Problema|MX|30|19-5-0",
  "1|Cody|Garbrandt|No Love|US|35|15-8-0",
  "1|Aleksandre|Topuria|El Conquistador|GE|30|7-2-0",
  "1|Kyler|Phillips|The Matrix|US|31|12-6-0",
  "1|Davey|Grant|Dangerous|EN|41|18-9-0",
  "1|Charles|Jourdain|Air|CA|31|18-9-1",
  "1|John|Castañeda|Sexi Mexi|US|35|21-9-1",
  "2|Nathaniel|Wood|The Prospect|EN|33|24-7-0",
  "2|Sean|Woodson|The Sniper|US|34|14-2-1",
  "2|Vinicius|Oliveira|Lok Dog|BR|31|24-4-0",
  "2|Joanderson|Brito|Tubarão|BR|31|20-5-1",
  "2|Daniel|Santos|Willycat|BR|31|14-3-0",
  "2|Jamall|Emmers|Pretty Boy|US|37|23-8-0",
  "2|Felipe|Lima|D'Ouro|BR|28|15-2-0",
  "2|Choi|Doo-ho|{{sortKorean SuperboyThe Korean Superboy}}|KR|35|17-5-1",
  "2|Miles|Johns|Chapo|US|32|16-5-0",
  "2|Jordan|Leavitt|The Monkey King|US|31|13-4-0",
  "2|Fernando|Padilla|El Valiente|MX|30|16-6-0",
  "2|Calvin|Kattar|The Boston Finisher|US|38|23-9-0",
  "2|Andre|Fili|Touchy|US|36|26-14-0",
  "2|Losene|Keita|Black Panther|BE|29|17-3-0",
  "2|Hyder|Amil|The Hurricane|US|36|11-3-0",
  "2|Melsik|Baghdasaryan|The Gun|AM|34|8-4-0",
  "2|Dan|Ige|100 Grand|US|35|19-12-0",
  "2|Kai|Kamaka III|The Fighting Hawaiian|US|31|18-9-1",
  "3|Grant|Dawson|The Prophet|US|32|25-3-1",
  "3|Beneil|Dariush||US|37|23-8-1",
  "3|Jim|Miller|{{sortA-10A-10}}|US|43|39-20-0",
  "3|Melquizael|Costa|The Dalmatian|BR|30|27-8-0",
  "3|Drakkar|Klose||US|38|16-4-1",
  "3|King|Green|King|US|40|36-19-1",
  "3|Chris|Duncan|The Problem|GB|33|16-2-0",
  "3|Drew|Dober||US|38|29-16-0",
  "3|Farès|Ziam|Smile Killer|FR|29|18-6-0",
  "3|Rong|Zhu||CN|26|29-6-0",
  "3|Chase|Hooper|The Dream|US|27|17-5-1",
  "3|Rafael|dos Anjos||BR|42|32-18-0",
  "3|Manuel|Torres|El Loco|MX|31|17-4-0",
  "3|Carlos Diego|Ferreira||BR|42|20-7-0",
  "3|Nasrat|Haqparast||MA|31|18-7-0",
  "3|Esteban|Ribovics|Gringo|AR|30|17-3-0",
  "3|Tofiq|Musayev||AZ|37|24-6-0",
  "3|Terrance|McKinney|T.Wrecks|US|32|19-9-0",
  "3|Axel|Sola||FR|29|13-1-1",
  "3|Jalin|Turner||US|31|16-9-0",
  "3|Alexander|Hernandez|The Great|US|34|19-9-0",
  "3|Rafa|García|Gifted|MX|32|18-5-0",
  "3|Nazim|Sadykhov|Black Wolf|AZ|32|11-3-1",
  "3|Mike|Davis|Beast Boy|US|34|12-4-0",
  "3|Mason|Jones|The Dragon|GB|31|18-3-0",
  "3|Sodiq|Yusuff|Super|NG|33|13-5-0",
  "3|Joaquim|Silva|Netto BJJ|BR|37|14-5-0",
  "3|Magomed|Zaynukov|Wild Chanco|RU|31|8-0-0",
  "3|Mateusz|Rębecki|Chińczyk|PL|34|21-6-0",
  "3|Claudio|Puelles|Prince of Peru|PE|30|12-5-0",
  "3|Jared|Gordon|Flash|US|38|22-10-0",
  "3|Gabriel|Green|Gifted|US|33|12-5-0",
  "3|Billy|Quarantillo||US|38|18-8-0",
  "3|Jai|Herbert|The Black Country Banger|EN|38|15-6-1",
  "3|Nikolas|Motta|Iron|BR|33|15-7-0",
  "3|Daniel|Zellhuber|Golden Boy|MX|27|15-4-0",
  "3|Ottman|Azaitar|Bulldozer|DE|36|13-3-0",
  "3|Matt|Frevola|Steamrolla|US|36|11-6-1",
  "4|Neil|Magny|The Haitian Sensation|US|39|32-14-0",
  "4|Shavkat|Rakhmonov|Nomad|KZ|32|19-0-0",
  "4|Jake|Matthews|The Celtic Kid|AU|32|23-9-0",
  "4|Joel|Álvarez|El Fenomeno|ES|33|23-5-0",
  "4|Jeremiah|Wells||US|40|14-4-1",
  "4|Randy|Brown|Rude Boy|JM|36|20-9-0",
  "4|Nicolas|Dalby|Lokomotivo|DK|42|24-6-1",
  "4|Gunnar|Nelson|Gunni|IS|38|19-6-1",
  "4|Santiago|Ponzinibbio|Gente Boa|AR|40|30-10-0",
  "4|Ignacio|Bahamondes|La Jaula|CL|29|18-7-0",
  "4|Muslim|Salikhov|King of Kung Fu|RU|42|22-7-0",
  "4|Chris|Curtis|The Action Man|US|39|32-13-0",
  "4|Roberto|Soldić|Robocop|HR|31|22-4-0",
  "4|Jack|Hermansson|{{sortJokerThe Joker}}|NO|38|24-10-0",
  "4|Chidi|Njokuani|Chidi Bang Bang|US|38|26-12-0",
  "4|Khaos|Williams|Khaos The Ox Fighter|US|32|16-6-0",
  "4|Geoff|Neal|Handz of Steel|US|36|16-8-0",
  "4|Punahele|Soriano|Story Time|US|34|13-5-0",
  "4|Austin|Vanderford|The Gentleman|US|36|13-3-0",
  "4|Islam|Dulatov|The Ripper|DE|28|12-2-0",
  "4|Ramiz|Brahimaj||US|34|13-7-0",
  "4|Farman|Hasanov||AZ|31|5-1-0",
  "5|Vicente|Luque|{{sortSilent AssassinThe Silent Assassin}}|BR|35|24-13-1",
  "5|Nursulton|Ruziboev|Black|UZ|33|37-10-2",
  "5|Park|Jun-yong|{{sortIron TurtleThe Iron Turtle}}|KR|35|20-7-0",
  "5|Ateba|Gautier|The Silent Assassin|CM|24|11-2-0",
  "5|Ismail|Naurdiev|The Austrian Wonderboy|AT|30|26-8-0",
  "5|Edmen|Shahbazyan|The Golden Boy|US|29|17-6-0",
  "5|Andre|Petroski||US|35|14-6-0",
  "5|Brad|Tavares||US|39|21-12-0",
  "5|Yousri|Belgaroui|Baby Face Assassin|NL|34|11-4-0",
  "5|Michał|Oleksiejczuk|Hussar|PL|31|22-10-0",
  "5|Kelvin|Gastelum||US|35|20-11-0",
  "5|Azamat|Bekoev|Iron|RU|31|20-5-0",
  "5|Rodolfo|Vieira|Tha Black Belt Hunter|BR|37|12-5-0",
  "5|Jacob|Malkoun|Mamba|AU|31|10-4-0",
  "5|Brunno|Ferreira|The Hulk|BR|34|15-5-0",
  "5|Zachary|Reese|Savage|US|32|11-4-0",
  "5|César|Almeida|Cesinha|BR|38|8-3-0",
  "5|Jackson|McVey|The Moose|US|27|8-2-0",
  "5|Robert|Bryczek||PL|36|18-8-0",
  "5|Jared|Cannonier|{{sortKilla GorillaTha Killa Gorilla}}|US|42|18-11-0",
  "5|Marvin|Vettori|{{sortItalian DreamThe Italian Dream}}|IT|33|19-11-1",
  "5|Kyle|Daukaus|The D'Arce Knight|US|33|17-6-0",
  "5|Dustin|Stoltzfus||US|35|17-8-0",
  "5|Cody|Brundage||US|32|12-9-1",
  "5|Duško|Todorović|Thunder|RS|32|13-7-0",
  "5|Marc-André|Barriault|Power Bar|CA|36|18-10-0",
  "5|Mickey|Gall||US|34|7-8-0",
  "6|Modestas|Bukauskas|The Baltic Gladiator|LT|32|21-7-0",
  "6|Jamahal|Hill|Sweet Dreams|US|35|13-3-0",
  "6|Roman|Dolidze|Bazooka|GE|38|15-6-0",
  "6|Dustin|Jacoby|The Hanyak|US|38|22-9-1",
  "6|Zhang|Mingyang|Mountain Tiger|CN|28|19-8-0",
  "6|Volkan|Oezdemir|No Time|CH|37|21-8-0",
  "6|Iwo|Baraniewski|Rudy|PL|28|9-1-0",
  "6|Jimmy|Crute|The Brute|AU|31|14-4-2",
  "6|Billy|Elekana||US|31|10-3-0",
  "6|Liu|Ce|The Oriental Dragon|CN|30|4-1-0",
  "6|İbo|Aslan|The Last Ottoman|TR|30|14-4-0",
  "6|Junior|Tafa|The Juggernaut|AU|30|8-6-0",
  "6|Ion|Cuțelaba|The Hulk|MD|33|20-13-1",
  "7|Ryan|Spann|Superman|US|35|24-12-0",
  "7|Brando|Peričić|The Balkan Bear|AU|32|7-1-0",
  "7|Marcin|Tybura|Tybur|PL|41|27-12-0",
  "7|Anthony|Wint|Bow Down|US|31|9-0-0",
  "7|Mick|Parkin||EN|31|10-2-0",
  "7|Aleksandar|Rakić|Rocket|AT|34|15-6-0",
  "7|Tallison|Teixeira|Xicao|BR|27|10-2-0",
  "7|Tanner|Boser|The Bulldozer|CA|35|23-11-1",
  "7|Kennedy|Nzechukwu|The African Savage|NG|34|14-7-1",
  "7|Robelis|Despaigne|The Bad Boy|CU|38|7-2-0",
  "7|Jhonata|Diniz||BR|35|9-3-0",
  "7|Gable|Steveson||US|26|4-1-0",
  "7|Marcus|Buchecha||BR|36|5-3-1",
  "7|Tai|Tuivasa|Bam Bam|AU|33|14-11-0",
];

export interface LowerDef { id: string; div: number; first: string; last: string; nick: string; country: string; age: number; rec: [number, number, number] }
export const LOWER_ROSTER: LowerDef[] = LOWER.map((l) => {
  const [div, first, last, nick, country, age, rec] = l.split("|");
  const r = rec.split("-").map(Number);
  const id = "u-" + `${first}-${last}`.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return { id, div: Number(div), first, last, nick, country, age: Number(age), rec: [r[0], r[1], r[2] ?? 0] };
});
export const lowerFor = (div: number) => LOWER_ROSTER.filter((d) => d.div === div);
