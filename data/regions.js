/* State, province and regional services, shown under the national entry.
   "# slug | exam | who runs it | education | ways in before a degree | stages; | tip" starts a country. {r} is the region's name.
   Region rows: name | site | who runs it | exam | ways in before a degree | tip. Blank parts use the country's row. */
window.REGIONS = {};
{
  let c;
  for (const line of `
# india|State civil services exam|State Public Service Commission|A bachelor's degree in any subject for officer posts|Police constable, clerk and other junior posts after Class 10 or 12|Preliminary exam; Main written exam; Interview|You usually need to know the state's official language, and domicile rules apply to reserved seats. Check the age limit in the latest notice.
Andhra Pradesh|psc.ap.gov.in|Andhra Pradesh Public Service Commission (APPSC)|Group 1 and Group 2 services|Group 4 and police constable posts, when advertised|
Arunachal Pradesh|appsc.gov.in|Arunachal Pradesh Public Service Commission (APPSC)|Combined Competitive Exam (APPSCCE)|Group C posts through the state's Staff Selection Board (APSSB)|
Assam|apsc.nic.in|Assam Public Service Commission (APSC)|Combined Competitive Exam (ACS, APS and allied services)|Grade III and IV posts through state-level recruitment, open from Class 8, 10 or 12 by post|
Bihar|bpsc.bihar.gov.in|Bihar Public Service Commission (BPSC)|Combined Competitive Exam (CCE)|Inter-level posts through the Staff Selection Commission (BSSC), and constable posts through CSBC|For 2026 guides gave a general upper age of 37 for men and 40 for women.
Chhattisgarh|psc.cg.gov.in|Chhattisgarh Public Service Commission (CGPSC)|State Service Exam|Posts filled through CG Vyapam exams|
Goa|gpsc.goa.gov.in|Goa Public Service Commission (GPSC)|Junior Scale Officer, Goa Civil Service, and other gazetted posts|Group C posts through the Goa Staff Selection Commission|Knowledge of Konkani is essential for most posts, and Marathi is desirable.
Gujarat|www.gpsc.gujarat.gov.in|Gujarat Public Service Commission (GPSC)|Gujarat Administrative and Civil Services, Class 1 and 2|Class 3 posts through GSSSB, and constable posts|For 2026 guides gave a general age range of 20 to 35.
Haryana|hpsc.gov.in|Haryana Public Service Commission (HPSC)|HCS (Executive Branch) and allied services|Group C and D posts through the Common Eligibility Test run for HSSC|
Himachal Pradesh|hppsc.hp.gov.in|Himachal Pradesh Public Service Commission (HPPSC)|Himachal Pradesh Administrative Service (HPAS) combined exam|Class 3 posts through the state's Rajya Chayan Aayog|
Jharkhand|jpsc.gov.in|Jharkhand Public Service Commission (JPSC)|Combined Civil Services Exam|Matric and Inter level posts through JSSC|
Karnataka|kpsc.kar.nic.in|Karnataka Public Service Commission (KPSC)|Gazetted Probationers exam (KAS)|Group C posts such as SDA after PUC, and police constable|A Kannada language test is part of selection.
Kerala|keralapsc.gov.in|Kerala Public Service Commission (KPSC)|Kerala Administrative Service (KAS)|Lower Division Clerk and other posts after SSLC, through the same commission|Register once on the commission's Thulasi portal, then apply to each post.
Madhya Pradesh|mppsc.mp.gov.in|Madhya Pradesh Public Service Commission (MPPSC)|State Service Exam|Patwari, constable and Group posts through MPESB|For 2026 guides gave a general age range of 21 to 40, and 21 to 33 for uniformed posts.
Maharashtra|mpsc.gov.in|Maharashtra Public Service Commission (MPSC)|Maharashtra Gazetted Civil Services exam (Rajyaseva): Deputy Collector, DySP, Tehsildar and more|MPSC Group B and Group C combined exams mostly need a degree. Police constable needs Class 12, and district bodies advertise other junior posts|For 2026 guides gave a general age range of 19 to 38. The main exam is now descriptive, and it includes Marathi, so keep writing in Marathi and English.
Manipur|mpscmanipur.gov.in|Manipur Public Service Commission (MPSC)|Manipur Civil Services Combined Competitive Exam||
Meghalaya|meghalaya.gov.in|Meghalaya Public Service Commission (MPSC)|Meghalaya Civil Service exam|District posts through District Selection Committees|
Mizoram|mpsc.mizoram.gov.in|Mizoram Public Service Commission (MPSC)|Mizoram Civil Services combined exam|Group B and C posts through the Subordinate Services Selection Board|Knowledge of Mizo is usually asked for.
Nagaland|npsc.nagaland.gov.in|Nagaland Public Service Commission (NPSC)|NCS, NPS and allied services exam|Group C posts through the Nagaland Staff Selection Board|
Odisha|opsc.gov.in|Odisha Public Service Commission (OPSC)|Odisha Civil Services exam (OCS)|Junior posts through OSSC and OSSSC|For 2026 guides gave a general upper age of 38. You must be able to read and write Odia.
Punjab|ppsc.gov.in|Punjab Public Service Commission (PPSC)|Punjab State Civil Services exam (PCS)|Clerk and other Group C posts through PSSSB|For 2026 guides gave a general age range of 21 to 37. Punjabi up to Class 10 level is needed, so take it now.
Rajasthan|rpsc.rajasthan.gov.in|Rajasthan Public Service Commission (RPSC)|State and Subordinate Services exam (RAS and RTS)|Posts after Class 10 or 12 through the Rajasthan Staff Selection Board and its Common Eligibility Test|
Sikkim|spsc.sikkim.gov.in|Sikkim Public Service Commission (SPSC)|Sikkim State Civil Service combined exam||Local certificate rules are strict, so check them early.
Tamil Nadu|tnpsc.gov.in|Tamil Nadu Public Service Commission (TNPSC)|Group I services|Group IV posts, including Village Administrative Officer, are open after Class 10|Tamil is tested, so keep studying it.
Telangana|tgpsc.gov.in|Telangana Public Service Commission (TGPSC)|Group 1 and Group 2 services|Group 4 posts, when advertised, and police constable posts|
Tripura|tpsc.tripura.gov.in|Tripura Public Service Commission (TPSC)|Tripura Civil Service and Police Service combined exam|Group C and D posts through the Joint Recruitment Board|
Uttar Pradesh|uppsc.up.nic.in|Uttar Pradesh Public Service Commission (UPPSC)|Combined State / Upper Subordinate Services exam (PCS)|The Preliminary Eligibility Test (PET) run by UPSSSC is open after Class 10|For 2026 guides gave a general age range of 21 to 40.
Uttarakhand|psc.uk.gov.in|Uttarakhand Public Service Commission (UKPSC)|Combined State Civil Services exam (PCS)|Group C posts through UKSSSC|
West Bengal|psc.wb.gov.in|West Bengal Public Service Commission (WBPSC)|West Bengal Civil Service exam (WBCS)|The Clerkship exam is open after Madhyamik, and police constable posts|For 2026 guides gave an upper age of 36 for Group A.
Andaman and Nicobar Islands|andaman.gov.in|The islands' Administration. Senior civil posts are filled through UPSC (DANICS)|UPSC Civil Services exam for officers, department recruitment for other posts||There is no separate commission for the islands.
Chandigarh|chandigarh.gov.in|Chandigarh Administration|Department recruitment. Officers often come from Punjab, Haryana and the central services||There is no separate commission for Chandigarh.
Dadra and Nagar Haveli and Daman and Diu|ddd.gov.in|The territory's Administration|Department recruitment. Officers come through UPSC (DANICS)||There is no separate commission for this territory.
Delhi|dsssb.delhi.gov.in|Delhi Subordinate Services Selection Board (DSSSB). Officers come through UPSC (DANICS)|DSSSB exams for Group B and C posts|DSSSB posts open after Class 10 or 12|
Jammu and Kashmir|jkpsc.nic.in|Jammu and Kashmir Public Service Commission (JKPSC)|Combined Competitive Exam (JKAS and allied services)|Class 10, 12 and other posts through JKSSB|
Ladakh|ladakh.gov.in|Administration of Ladakh and its subordinate selection boards|Board exams for subordinate posts||Rules are new here, so read each notice closely.
Lakshadweep|lakshadweep.gov.in|Lakshadweep Administration|Department recruitment||There is no separate commission for the islands.
Puducherry|recruitment.py.gov.in|Government of Puducherry. Many senior posts are filled through UPSC|Department exams for Group B and C posts|Clerk and constable posts after Class 12|There is no separate commission for Puducherry.
# pakistan|Provincial Management Service (PMS) and other posts|Provincial Public Service Commission|A bachelor's degree, usually second division|Clerk, police and other junior posts after Matric or Intermediate|Written exam; Psychological assessment; Interview|A domicile from the province is needed. Age limits have changed recently, so read the latest advertisement.
Punjab|ppsc.gop.pk|Punjab Public Service Commission (PPSC)|||A two-year age relaxation was reported for PMS from January 2026 to December 2027.
Sindh|spsc.gos.pk|Sindh Public Service Commission (SPSC)|Combined Competitive Exam||
Khyber Pakhtunkhwa|kppsc.gov.pk|Khyber Pakhtunkhwa Public Service Commission (KPPSC)|||The upper age was reported as raised from 30 to 35 for the 2025 and 2026 exams only.
Balochistan|bpsc.gob.pk|Balochistan Public Service Commission (BPSC)|Combined Competitive Exam||
Azad Jammu and Kashmir||AJK Public Service Commission|Combined Competitive Exam||
Gilgit-Baltistan|fpsc.gov.pk|Senior posts have been filled through the Federal Public Service Commission (FPSC)|Advertised competitive posts||
Islamabad Capital Territory|fpsc.gov.pk|Federal Public Service Commission (FPSC) and federal departments|Federal posts and CSS||
# nepal|Province civil service and local level exams|Province Public Service Commission|A bachelor's degree for officer level|Assistant posts at lower education levels|First-stage exam; Written exam; Interview|These commissions also fill posts in municipalities, and each has its own application portal.
Koshi|
Madhesh|ppsc.madhesh.gov.np
Bagmati|ppsc.bagamati.gov.np
Gandaki|ppsc.gandaki.gov.np
Lumbini|ppsc.lumbini.gov.np
Karnali|ppsc.karnali.gov.np
Sudurpashchim|
# sri-lanka|Provincial public service exams|{r} Provincial Public Service Commission|A degree for officer posts|Clerical, technical and teaching support posts after O/L or A/L|Written exam; Interview|Notices appear on the provincial council's website and in the Gazette.
Central|
Eastern|
North Central|
North Western|
Northern|
Sabaragamuwa|
Southern|
Uva|
Western|
# china|Provincial civil service exam (shengkao)|{r} civil service authority|Usually a bachelor's degree. Some posts accept junior college graduates|A few grassroots posts|Written aptitude test and essay; Interview; Physical and background checks|Many provinces hold a joint written exam in spring. Some posts ask for local household registration.
Anhui|www.ah.gov.cn
Beijing|beijing.gov.cn
Chongqing|cq.gov.cn
Fujian|fujian.gov.cn
Gansu|www.gansu.gov.cn
Guangdong|www.gd.gov.cn
Guangxi|www.gxzf.gov.cn
Guizhou|guizhou.gov.cn
Hainan|www.hainan.gov.cn
Hebei|www.hebei.gov.cn
Heilongjiang|hlj.gov.cn
Henan|henan.gov.cn
Hubei|hubei.gov.cn
Hunan|hunan.gov.cn
Inner Mongolia|www.nmg.gov.cn
Jiangsu|www.jiangsu.gov.cn
Jiangxi|www.jiangxi.gov.cn
Jilin|jl.gov.cn
Liaoning|www.ln.gov.cn
Ningxia|www.nx.gov.cn
Qinghai|www.qinghai.gov.cn
Shaanxi|www.shaanxi.gov.cn
Shandong|www.shandong.gov.cn
Shanghai|shanghai.gov.cn
Shanxi|www.shanxi.gov.cn
Sichuan|www.sc.gov.cn
Tianjin|www.tj.gov.cn
Tibet|www.xizang.gov.cn
Xinjiang|xinjiang.gov.cn
Yunnan|www.yn.gov.cn
Zhejiang|www.zj.gov.cn
# japan|Prefectural civil service exams|{r} personnel commission|University level for most officer posts|A separate exam for high school graduates|First written exam; Second exam with interview|Cities run their own exams too. Many prefectures now offer a lighter test for some posts.
${'Hokkaido Aomori Iwate Miyagi Akita Yamagata Fukushima Ibaraki Tochigi Gunma Saitama Chiba Tokyo Kanagawa Niigata Toyama Ishikawa Fukui Yamanashi Nagano Gifu Shizuoka Aichi Mie Shiga Kyoto Osaka Hyogo Nara Wakayama Tottori Shimane Okayama Hiroshima Yamaguchi Tokushima Kagawa Ehime Kochi Fukuoka Saga Nagasaki Kumamoto Oita Miyazaki Kagoshima Okinawa'.split(' ').map(n => n + '|' + (n === 'Tokyo' ? 'www.metro.tokyo.lg.jp' : n === 'Hyogo' ? 'web.pref.hyogo.lg.jp' : 'www.pref.' + n.toLowerCase() + (/Kyoto|Aichi|Kumamoto|Miyagi|Ehime|Yamagata|Yamanashi|Gunma|Iwate|Ibaraki|Kagoshima|Oita|Shizuoka/.test(n) ? '.jp' : '.lg.jp'))).join('\n')}
# south-korea|Local civil servant exams, Grades 7 and 9|{r} government|No formal degree requirement for most open exams|Grade 9 posts can be entered straight after high school|Written exam; Interview|Most areas ask for past or present residence there.
${'Seoul,Busan,Daegu,Incheon,Gwangju,Daejeon,Ulsan,Sejong,Gyeonggi,Gangwon,North Chungcheong,South Chungcheong,North Jeolla,South Jeolla,North Gyeongsang,South Gyeongsang,Jeju'.split(',').map(n => n + '|local.gosi.go.kr').join('\n')}
# malaysia|State public service posts|{r} state public service commission or state secretary's office|A degree for officer posts|Many posts open with SPM or a diploma|Application; Test; Interview|State posts are separate from the federal SPA posts, and most states prefer people born or living there.
Johor|www.johor.gov.my
Kedah|kedah.gov.my
Kelantan|www.kelantan.gov.my
Melaka|www.melaka.gov.my
Negeri Sembilan|www.ns.gov.my
Pahang|www.pahang.gov.my
Penang|www.penang.gov.my
Perak|www.perak.gov.my
Perlis|www.perlis.gov.my
Sabah|www.sabah.gov.my|Sabah State Public Service Commission
Sarawak|www.sarawak.gov.my|Sarawak State Public Service Commission
Selangor|www.selangor.gov.my
Terengganu|www.terengganu.gov.my
# indonesia|CPNS selection for provincial posts|{r} provincial government, within the national CPNS system|A diploma or bachelor's degree for most posts|Some posts for SMA or SMK graduates|Document check; Basic competency test (SKD); Field competency test (SKB)|You apply on the national portal and choose the province as the employer. Districts and cities have their own quotas.
Aceh|www.acehprov.go.id
Bali|baliprov.go.id
Bangka Belitung Islands|babelprov.go.id
Banten|www.bantenprov.go.id
Bengkulu|www.bengkuluprov.go.id
Central Java|www.jatengprov.go.id
Central Kalimantan|www.kalteng.go.id
Central Papua|
Central Sulawesi|sultengprov.go.id
East Java|jatimprov.go.id
East Kalimantan|kaltimprov.go.id
East Nusa Tenggara|nttprov.go.id
Gorontalo|gorontaloprov.go.id
Highland Papua|
Jakarta|jakarta.go.id
Jambi|jambiprov.go.id
Lampung|lampungprov.go.id
Maluku|www.malukuprov.go.id
North Kalimantan|kaltaraprov.go.id
North Maluku|malutprov.go.id
North Sulawesi|sulutprov.go.id
North Sumatra|sumutprov.go.id
Papua|papua.go.id
Riau|riau.go.id
Riau Islands|kepriprov.go.id
South Kalimantan|kalselprov.go.id
South Papua|
South Sulawesi|www.sulselprov.go.id
South Sumatra|sumselprov.go.id
Southeast Sulawesi|www.sultraprov.go.id
Southwest Papua|
West Java|jabarprov.go.id
West Kalimantan|kalbarprov.go.id
West Nusa Tenggara|www.ntbprov.go.id
West Papua|papuabaratprov.go.id
West Sulawesi|sulbarprov.go.id
West Sumatra|sumbarprov.go.id
Yogyakarta|www.jogjaprov.go.id
# united-arab-emirates|Emirate government jobs|{r} government and its human resources department|A bachelor's degree for most officer posts|Some posts and cadet programmes after secondary school|Online application; Assessment; Interview|Each emirate hires for its own departments, separately from the federal government. Many posts give priority to citizens.
Abu Dhabi|tamm.abudhabi
Ajman|www.ajman.ae
Dubai|dubaicareers.ae
Fujairah|fujairah.ae
Ras Al Khaimah|www.rak.ae
Sharjah|sharjah.ae
Umm Al Quwain|www.uaq.ae
# united-kingdom|Devolved and local government jobs|{r}: devolved government or local councils|A degree for most graduate schemes|Apprenticeships and administrative posts from 16|Application; Tests; Interview|Local councils hire separately, and many run a graduate or apprenticeship scheme.
England|local.gov.uk|Local councils. There is no separate civil service for England|Council jobs and the local government graduate programme
Scotland|work-for-scotland.org|Scottish Government
Wales|gov.wales|Welsh Government|Welsh Government jobs||Welsh language skills help, and some posts need them.
Northern Ireland|nidirect.gov.uk|Northern Ireland Civil Service (NICS), which is separate from the Home Civil Service|NICS Staff Officer, Executive Officer and Administrative Officer competitions
# united-states|State government jobs|The state's personnel or human resources office|A bachelor's degree for many professional posts. Experience can count instead|Clerical, trade, corrections and trainee posts with a high school diploma|Application; Exam or scored review where the state uses one; Interview; Background check|Some states still use civil service exams and others have dropped most of them. Cities and counties hire separately.
Alabama|personnel.alabama.gov
Alaska|workplace.alaska.gov
Arizona|azstatejobs.gov
Arkansas|arcareers.arkansas.gov
California|calcareers.ca.gov|California Department of Human Resources (CalHR)|State exams, then job applications on CalCareers||For most permanent posts you pass the exam for that job type first, then apply for vacancies.
Colorado|careers.colorado.gov
Connecticut|jobapscloud.com/CT
Delaware|statejobs.delaware.gov
District of Columbia|careers.dc.gov
Florida|jobs.myflorida.com
Georgia|careers.georgia.gov
Hawaii|dhrd.hawaii.gov
Idaho|statecareers.idaho.gov
Illinois|illinois.jobs2web.com
Indiana|in.gov/spd
Iowa|das.iowa.gov
Kansas|jobs.ks.gov
Kentucky|personnel.ky.gov
Louisiana|civilservice.louisiana.gov|Louisiana State Civil Service
Maine|maine.gov/bhr/state-jobs
Maryland|dbm.maryland.gov
Massachusetts|mass.gov/civil-service|Civil Service Unit, Human Resources Division|State jobs, with civil service exams mainly for police and fire
Michigan|michigan.gov/mdcs|Michigan Civil Service Commission
Minnesota|mn.gov/careers
Mississippi|mspb.ms.gov
Missouri|mocareers.mo.gov
Montana|statecareers.mt.gov
Nebraska|statejobs.nebraska.gov
Nevada|hr.nv.gov
New Hampshire|das.nh.gov
New Jersey|nj.gov/csc|New Jersey Civil Service Commission|Civil service exams and announcements
New Mexico|www.spo.state.nm.us
New York|cs.ny.gov|New York State Department of Civil Service|Competitive civil service exams||Most state jobs use an exam, though the NY HELPS scheme has waived it for many posts for now.
North Carolina|oshr.nc.gov
North Dakota|omb.nd.gov
Ohio|das.ohio.gov
Oklahoma|oklahoma.gov/omes
Oregon|oregon.gov/jobs
Pennsylvania|employment.pa.gov
Rhode Island|hr.ri.gov
South Carolina|careers.sc.gov
South Dakota|bhr.sd.gov
Tennessee|tn.gov/careers
Texas|workintexas.com|Each state agency hires for itself
Utah|dhrm.utah.gov
Vermont|careers.vermont.gov
Virginia|jobs.virginia.gov
Washington|careers.wa.gov
West Virginia|personnel.wv.gov
Wisconsin|wisc.jobs
Wyoming|ai.wyo.gov
# canada|Provincial and territorial public service jobs|{r} public service|A degree for officer posts|Clerical posts with a secondary diploma, summer student jobs and internships|Application; Tests; Interview; Checks|There is usually no single exam. Look for the province's student and internship programmes.
Alberta|www.alberta.ca
British Columbia|bcpublicservice.gov.bc.ca
Manitoba|gov.mb.ca/govjobs
New Brunswick|gnb.ca
Newfoundland and Labrador|gov.nl.ca
Northwest Territories|www.gov.nt.ca
Nova Scotia|jobs.novascotia.ca
Nunavut|gov.nu.ca
Ontario|www.gojobs.gov.on.ca
Prince Edward Island|princeedwardisland.ca
Quebec|recrutement.carrieres.gouv.qc.ca|Government of Quebec|||French is the working language.
Saskatchewan|saskatchewan.ca
Yukon|yukon.ca
# australia|State or territory government jobs and graduate programmes|{r} public service|A degree for graduate programmes|Traineeships and school-leaver programmes|Online application; Assessment; Interview; Checks|Each state runs its own graduate intake, usually once a year.
Australian Capital Territory|jobs.act.gov.au
New South Wales|iworkfor.nsw.gov.au
Northern Territory|jobs.nt.gov.au
Queensland|smartjobs.qld.gov.au
South Australia|iworkfor.sa.gov.au
Tasmania|jobs.tas.gov.au
Victoria|careers.vic.gov.au
Western Australia|jobs.wa.gov.au
# germany|State civil service tracks (Landesbeamte)|{r} state government|A degree for the higher tracks|Paid training in the middle track after Grade 10, and paid dual study with Abitur|Application; Selection test; Interview; Paid preparatory service|Police, tax offices, schools and courts are run by the states, so this is where most civil servants work.
Baden-Württemberg|baden-wuerttemberg.de
Bavaria|bayern.de|Bavarian State Personnel Committee (LPA) and state authorities|State selection exam for the second and third qualification levels
Berlin|berlin.de
Brandenburg|brandenburg.de
Bremen|bremen.de
Hamburg|www.hamburg.de
Hesse|hessen.de
Lower Saxony|niedersachsen.de
Mecklenburg-Vorpommern|mecklenburg-vorpommern.de
North Rhine-Westphalia|land.nrw
Rhineland-Palatinate|rlp.de
Saarland|saarland.de
Saxony|www.sachsen.de
Saxony-Anhalt|sachsen-anhalt.de
Schleswig-Holstein|www.schleswig-holstein.de
Thuringia|thueringen.de
# austria|State and municipal vacancies|{r} state government|A degree for the top service group|Apprenticeships and posts for Matura holders|Application; Selection test or hearing; Basic training|State posts are advertised apart from the federal ones.
Burgenland|burgenland.at
Carinthia|www.ktn.gv.at
Lower Austria|noe.gv.at
Salzburg|salzburg.gv.at
Styria|verwaltung.steiermark.at
Tyrol|tirol.gv.at
Upper Austria|land-oberoesterreich.gv.at
Vienna|wien.gv.at
Vorarlberg|vorarlberg.at
# switzerland|Cantonal administration jobs|{r} cantonal administration|A degree for policy posts|Apprenticeships in the cantonal administration|Application; Interview; Checks|Cantons run schools, police and hospitals, so they hire widely. Use the canton's official language.
Aargau|www.ag.ch
Appenzell Ausserrhoden|ar.ch
Appenzell Innerrhoden|ai.ch
Basel-Landschaft|www.bl.ch
Basel-Stadt|www.bs.ch
Bern|www.be.ch
Fribourg|fr.ch
Geneva|www.ge.ch
Glarus|www.gl.ch
Graubünden|www.gr.ch
Jura|jura.ch
Lucerne|www.lu.ch
Neuchâtel|www.ne.ch
Nidwalden|nw.ch
Obwalden|ow.ch
Schaffhausen|sh.ch
Schwyz|sz.ch
Solothurn|www.so.ch
St. Gallen|www.sg.ch
Thurgau|www.tg.ch
Ticino|www.ti.ch
Uri|www.ur.ch
Valais|www.vs.ch
Vaud|vd.ch
Zug|zg.ch
Zurich|zh.ch
# belgium|Regional and community government jobs|{r} public service|A master's for level A, a bachelor's for level B|Level C with a secondary diploma, and level D posts|Screening; Job-specific tests; Interview|The language of the region matters most.
Brussels-Capital Region|talent.brussels
Flanders|vlaanderen.be
German-speaking Community|ostbelgienlive.be
Wallonia|www.wallonie.be
# spain|Regional competitive exams (oposiciones)|{r} regional government|A degree for groups A1 and A2|Group C1 with Bachillerato or Técnico, and group C2 with ESO|Written tests; Oral or practical tests; Merit points in some competitions|Teachers, health staff and many administrators are hired by the regions. Some ask for the regional language.
Andalusia|juntadeandalucia.es
Aragon|www.aragon.es
Asturias|www.asturias.es
Balearic Islands|www.caib.es
Basque Country|euskadi.eus
Canary Islands|www.gobiernodecanarias.org
Cantabria|www.cantabria.es
Castile and León|www.jcyl.es
Castilla-La Mancha|www.castillalamancha.es
Catalonia|gencat.cat
Ceuta|www.ceuta.es
Extremadura|juntaex.es
Galicia|xunta.gal
La Rioja|larioja.org
Madrid|comunidad.madrid
Melilla|melilla.es
Murcia|carm.es
Navarre|www.navarra.es
Valencian Community|www.gva.es
# italy|Regional public competitions (concorsi)|{r} region and its local bodies|A degree for officials (funzionari)|Assistant posts with an upper secondary diploma|Pre-selection test in large competitions; Written exam; Oral exam|Regional and municipal calls also appear on the national inPA portal.
Abruzzo|regione.abruzzo.it
Aosta Valley|www.regione.vda.it||||French is also tested.
Apulia|www.regione.puglia.it
Basilicata|regione.basilicata.it
Calabria|www.regione.calabria.it
Campania|regione.campania.it
Emilia-Romagna|regione.emilia-romagna.it
Friuli-Venezia Giulia|www.regione.fvg.it
Lazio|regione.lazio.it
Liguria|www.regione.liguria.it
Lombardy|regione.lombardia.it
Marche|regione.marche.it
Molise|www.regione.molise.it
Piedmont|www.regione.piemonte.it
Sardinia|regione.sardegna.it
Sicily|regione.sicilia.it
Trentino-South Tyrol|regione.taa.it||||South Tyrol asks for certified German and Italian.
Tuscany|www.regione.toscana.it
Umbria|www.regione.umbria.it
Veneto|www.regione.veneto.it
# nigeria|State civil service recruitment|{r} State Civil Service Commission|A degree or HND for officer entry|Posts with OND, NCE or an O-Level certificate|Application; Test; Interview|Most states ask for a certificate of origin or residence. Never pay anyone for a form.
${'Abia,Adamawa,Akwa Ibom,Anambra,Bauchi,Bayelsa,Benue,Borno,Cross River,Delta,Ebonyi,Edo,Ekiti,Enugu,Gombe,Imo,Jigawa,Kaduna,Kano,Katsina,Kebbi,Kogi,Kwara,Lagos,Nasarawa,Niger,Ogun,Ondo,Osun,Oyo,Plateau,Rivers,Sokoto,Taraba,Yobe,Zamfara'.split(',').map(n => n + '|' + (n === 'Kaduna' ? 'kdsg' : n === 'Osun' ? 'www.osunstate' : n.toLowerCase().replace(' ', '') + 'state') + '.gov.ng').join('\n')}
Federal Capital Territory|www.fcta.gov.ng|FCT Civil Service Commission
# ethiopia|Regional civil service posts|{r} civil service bureau|A degree or diploma for most posts|Posts with a TVET certificate|Application; Test; Interview|The region's working language is usually needed.
Addis Ababa|
Afar|
Amhara|
Benishangul-Gumuz|
Central Ethiopia|
Dire Dawa|
Gambela|
Harari|
Oromia|
Sidama|
Somali|
South Ethiopia|
South West Ethiopia|
Tigray|
# kenya|County government jobs|{r} County Public Service Board|A degree for officer posts|Clerical and support posts with a secondary certificate|Application; Shortlisting; Interview|Posts are advertised on the county website and in newspapers.
${"Baringo,Bomet,Bungoma,Busia,Elgeyo-Marakwet,Embu,Garissa,Homa Bay,Isiolo,Kajiado,Kakamega,Kericho,Kiambu,Kilifi,Kirinyaga,Kisii,Kisumu,Kitui,Kwale,Laikipia,Lamu,Machakos,Makueni,Mandera,Marsabit,Meru,Migori,Mombasa,Murang'a,Nairobi,Nakuru,Nandi,Narok,Nyamira,Nyandarua,Nyeri,Samburu,Siaya,Taita-Taveta,Tana River,Tharaka-Nithi,Trans Nzoia,Turkana,Uasin Gishu,Vihiga,Wajir,West Pokot".split(',').map(n => n + '|' + (n === 'Busia' ? 'www.busiacounty' : n.toLowerCase().replace(/[^a-z]/g, '')) + '.go.ke').join('\n')}
# south-africa|Provincial government posts and internships|{r} provincial departments|A degree or diploma for officer posts|Clerical posts with Grade 12, and learnerships|Application on form Z83; Shortlisting; Interview and tests|Schools and hospitals are run by the provinces, so many public jobs are here.
Eastern Cape|ecprov.gov.za
Free State|www.freestateonline.fs.gov.za
Gauteng|www.gauteng.gov.za
KwaZulu-Natal|www.kznonline.gov.za
Limpopo|www.limpopo.gov.za
Mpumalanga|www.mpumalanga.gov.za
North West|
Northern Cape|www.northern-cape.gov.za
Western Cape|www.westerncape.gov.za
# brazil|State public competitions (concursos estaduais)|{r} state government and its hired exam boards|A degree for higher-level posts|Middle-level posts with ensino médio, including many police posts|Objective tests; Written tests; Fitness or qualifications review|State police, tax offices, courts and schools each hold their own competitions. Cities do too.
${'Acre:ac,Alagoas:alagoas.al,Amapá:ap,Amazonas:amazonas.am,Bahia:ba,Ceará:ce,Distrito Federal:df,Espírito Santo:es,Goiás:go,Maranhão:ma,Mato Grosso:mt,Mato Grosso do Sul:ms,Minas Gerais:mg,Pará:pa,Paraíba:pb,Paraná:pr,Pernambuco:pe,Piauí:pi,Rio de Janeiro:rj,Rio Grande do Norte:rn,Rio Grande do Sul:rs,Rondônia:ro,Roraima:rr,Santa Catarina:sc,São Paulo:sp,Sergipe:se,Tocantins:to'.split(',').map(x => x.replace(':', '|www.') + '.gov.br').join('\n')}
# mexico|State government vacancies|{r} state government|A degree for professional posts|Administrative and police posts with upper secondary|CV review; Test where used; Interview|Only some states have a formal merit career service, so ask how posts are filled.
Aguascalientes|aguascalientes.gob.mx
Baja California|www.bajacalifornia.gob.mx
Baja California Sur|www.bcs.gob.mx
Campeche|campeche.gob.mx
Chiapas|chiapas.gob.mx
Chihuahua|www.chihuahua.gob.mx
Coahuila|coahuila.gob.mx
Colima|col.gob.mx
Durango|durango.gob.mx
Guanajuato|guanajuato.gob.mx
Guerrero|guerrero.gob.mx
Hidalgo|hidalgo.gob.mx
Jalisco|jalisco.gob.mx
Mexico City|www.cdmx.gob.mx
México (state)|www.edomex.gob.mx
Michoacán|www.michoacan.gob.mx
Morelos|morelos.gob.mx
Nayarit|nayarit.gob.mx
Nuevo León|nl.gob.mx
Oaxaca|www.oaxaca.gob.mx
Puebla|www.puebla.gob.mx
Querétaro|queretaro.gob.mx
Quintana Roo|www.qroo.gob.mx
San Luis Potosí|slp.gob.mx
Sinaloa|sinaloa.gob.mx
Sonora|sonora.gob.mx
Tabasco|www.tabasco.gob.mx
Tamaulipas|www.tamaulipas.gob.mx
Tlaxcala|www.tlaxcala.gob.mx
Veracruz|www.veracruz.gob.mx
Yucatán|www.yucatan.gob.mx
Zacatecas|www.zacatecas.gob.mx
# argentina|Provincial public employment|{r} provincial government|A degree for professional posts|Administrative and police posts with a secondary certificate|Application; Test or competition where used; Interview|Teachers, police and health staff are hired by the provinces.
Buenos Aires (city)|buenosaires.gob.ar
Buenos Aires (province)|gba.gob.ar
Catamarca|catamarca.gob.ar
Chaco|www.chaco.gob.ar
Chubut|chubut.gov.ar
Córdoba|www.cba.gov.ar
Corrientes|corrientes.gob.ar
Entre Ríos|entrerios.gov.ar
Formosa|formosa.gob.ar
Jujuy|www.jujuy.gob.ar
La Pampa|lapampa.gob.ar
La Rioja|larioja.gob.ar
Mendoza|www.mendoza.gov.ar
Misiones|misiones.gob.ar
Neuquén|www.neuquen.gov.ar
Río Negro|rionegro.gov.ar
Salta|salta.gob.ar
San Juan|sanjuan.gob.ar
San Luis|www.sanluis.gov.ar
Santa Cruz|santacruz.gob.ar
Santa Fe|www.santafe.gob.ar
Santiago del Estero|sde.gob.ar
Tierra del Fuego|www.tierradelfuego.gob.ar
Tucumán|tucuman.gob.ar
`.trim().split('\n')) {
    const p = line.replace(/^# /, '').split('|').map(s => s.trim());
    if (line[0] === '#') { const [slug, exam, body, min, early, stages, tip] = p; c = {exam, body, min, early, stages: stages.split(';').map(s => s.trim()), tip, list: []}; REGIONS[slug] = c; continue; }
    const [name, site, body, exam, early, tip] = p, k = {...c, name, own: !!(body || exam || tip), body: (body || c.body).replace('{r}', name), exam: exam || c.exam, early: early || c.early, tip: [tip, c.tip].filter(Boolean).join(' '), url: site && 'https://' + site};
    delete k.list; c.list.push(k);
  }
}
