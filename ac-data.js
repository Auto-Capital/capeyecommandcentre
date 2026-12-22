// CapEye Auto Capital | Version 1.2 | 24 August 2026 | Build v20260824
// ╔══════════════════════════════════════════════════════════════════╗
// ╔══════════════════════════════════════════════════════════════════╗
// ║   CAPEYE AUTO CAPITAL — LIVE DATA (Updated 10/04/2026)           ║
// ╚══════════════════════════════════════════════════════════════════╝
// ╚══════════════════════════════════════════════════════════════════╝

// V2: CapEYE stock starts EMPTY — Ibrahim adds all vehicles manually and
// assigns each to its correct department. (Previous seed of 276 vehicles removed.)
const AC_VEHICLES = [];


const AC_AUCTION_VEHICLES = [
  {"lotNo":"AC-AUC-001","registration":"DK19FGH","make":"FORD","model":"TRANSIT CUSTOM","variant":"2.0 EcoBlue 130 L1 H1","colour":"WHITE","mileage":"112000","mot":"14/06/2026","condition":"Fair","estimatedValue":5500,"reservePrice":4800,"auctionHouse":"BCA Blackbushe","auctionDate":"28/03/2026","auctionTime":"10:00","lotNumber":"B-142","status":"Entered","reason":"High mileage — below retail threshold","assignedTo":"Keith Hardy","notes":"Needs new rear tyres. MOT advisory on brakes."},
  {"lotNo":"AC-AUC-002","registration":"YH17KLM","make":"VAUXHALL","model":"VIVARO","variant":"1.6 CDTI 95ps L2 H1","colour":"WHITE","mileage":"145000","mot":"02/04/2026","condition":"Poor","estimatedValue":2800,"reservePrice":2200,"auctionHouse":"Manheim Birmingham","auctionDate":"02/04/2026","auctionTime":"09:30","lotNumber":"M-088","status":"Entered","reason":"Structural rust — not viable for retail","assignedTo":"Keith Hardy","notes":"Sill rust identified. Gearbox issue flagged by mechanic."},
  {"lotNo":"AC-AUC-003","registration":"PO65NOP","make":"MERCEDES","model":"VITO","variant":"2.1 113 CDI Tourer Select","colour":"SILVER","mileage":"98000","mot":"30/05/2026","condition":"Good","estimatedValue":7200,"reservePrice":6500,"auctionHouse":"BCA Blackbushe","auctionDate":"04/04/2026","auctionTime":"10:00","lotNumber":"B-207","status":"Awaiting Drop-off","reason":"Part-exchange — customer upgrade","assignedTo":"Ibrahim Ata","notes":"Full service history. Minor scuffs only."},
  {"lotNo":"AC-AUC-004","registration":"LX20QRS","make":"PEUGEOT","model":"PARTNER","variant":"1.5 BlueHDi 100 Professional","colour":"WHITE","mileage":"88500","mot":"11/08/2026","condition":"Fair","estimatedValue":5000,"reservePrice":4200,"auctionHouse":"Manheim Colchester","auctionDate":"10/04/2026","auctionTime":"11:00","lotNumber":"C-055","status":"Preparing","reason":"Fault codes — uneconomical to repair","assignedTo":"Keith Hardy","notes":"Multiple ECU codes. Cosmetically clean."},
  {"lotNo":"AC-AUC-005","registration":"SN22TUV","make":"CITROEN","model":"BERLINGO","variant":"1.5 BlueHDi 75 Van","colour":"WHITE","mileage":"55000","mot":"22/09/2026","condition":"Good","estimatedValue":6800,"reservePrice":6000,"auctionHouse":"BCA Blackbushe","auctionDate":"14/04/2026","auctionTime":"10:00","lotNumber":"B-315","status":"Sold at Auction","reason":"Part-exchange","assignedTo":"Ibrahim Ata","notes":"Sold for £6,400. Above reserve.","soldPrice":6400,"soldDate":"14/04/2026"}
];

// `sees` = the app stages/sections this person sees (CapEye Lite). 'all' = Full app.
// Mapping of the HR chart tokens → stage names is in CE_SEES_MAP below.
const AC_STAFF = [
{id:'sol', name:'Sol Adam', role:'Senior Management', dept:'Management', email:'sol@autocapital.co.uk', phone:'+44 7984 403318', canSeePurchasePrice:true, canSkipStages:true, canSendBack:true, admin:true, sees:'all', pin:'8607'},
  {id:'ali', name:'Ali Amood', role:'Senior Management', dept:'Management', email:'aftersales@autocapital.co.uk', phone:'+44 7944 858453', canSeePurchasePrice:true, canSkipStages:true, canSendBack:true, admin:true, sees:'all', pin:'9157'},
  {id:'keith', name:'Keith Hardy', role:'Senior Management', dept:'Management', email:'keith@autocapital.co.uk', phone:'+44 7760 621111', canSeePurchasePrice:true, canSkipStages:true, canSendBack:true, admin:true, sees:'all', dob:'12/07/1988', address:"Lansdown Road", ec1name:"Wife : Saira", ec1phone:'07495373216', ec2name:"", ec2phone:'', pin:'6943'},
  {id:'ibrahim', name:'Ibrahim Ata', role:'Management', dept:'Management', email:'ibrahim@autocapital.co.uk', phone:'+44 7778 880990', canSeePurchasePrice:true, canSkipStages:true, canSendBack:true, admin:true, sees:'all', dob:'25/06/1990', address:"119 Meadway, Bushey, WD23 2DJ", ec1name:"Wife: Meriam", ec1phone:'07300011102', ec2name:"Brother : Mahmoud", ec2phone:'07788137131', pin:'1372'},
  {id:'ajay', name:'Ajay Kawa', role:'Management', dept:'Management', email:'ajay@autocapital.co.uk', phone:'', canSeePurchasePrice:true, canSkipStages:true, canSendBack:true, admin:true, sees:'all', pin:'3131'},
  {id:'david', name:'David Lupu', role:'Workshop Manager', dept:'Management', email:'david@autocapital.co.uk', phone:'+44 7584 871763', canSeePurchasePrice:true, canSkipStages:true, canSendBack:true, admin:true, sees:'all', dob:'20/03/2004', address:"125, Rydens Way, Woking, Surrey, GU22 9DG", ec1name:"Mum", ec1phone:'07958532812', ec2name:"Dad", ec2phone:'07960221413', pin:'1678'},
  {id:'abu', name:'Abu Amar', role:'Accounts', dept:'Accounts', email:'accounts@autocapital.co.uk', phone:'+44 7717 244971', canSeePurchasePrice:true, canSkipStages:false, canSendBack:false, admin:false, sees:'all', dob:'', address:"", ec1name:"Son : Amar", ec1phone:'07543831392', ec2name:"", ec2phone:'', pin:'7171'},
  {id:'germaine', name:'Germaine Dua', role:'Sales', dept:'Sales', email:'germaine@autocapital.co.uk', phone:'+44 7926 840186', canSeePurchasePrice:false, canSkipStages:false, canSendBack:false, admin:false, sees:['Prep for Sale','Sold'], dob:'02/06/1994', address:"18 Hirst Crescent, Wembley, HA9 7HA", ec1name:"Father : Emmanuel", ec1phone:'07481313881', ec2name:"Mother : Benedicta", ec2phone:'07908218044', pin:'2159'},
  {id:'haider', name:'Haider Ahmed', role:'Sales', dept:'Sales', email:'haider@autocapital.co.uk', phone:'+44 7859 332335', canSeePurchasePrice:false, canSkipStages:false, canSendBack:false, admin:false, sees:['Prep for Sale','Sold'], pin:'5263'},
  {id:'moamel', name:'Moamel Al Ameri', role:'Sales', dept:'Sales', email:'moamel@autocapital.co.uk', phone:'+44 7853 355505', canSeePurchasePrice:false, canSkipStages:false, canSendBack:false, admin:false, sees:['Prep for Sale','Sold'], dob:'28/01/2003', address:"34 Rydal Crescent Perivale, UB6 8EG", ec1name:"Father : Hassib", ec1phone:'07985350224', ec2name:"", ec2phone:'', pin:'5761'},
  {id:'mustafa', name:'Mustafa Naama', role:'Advertising', dept:'Advertising', email:'mustafa@autocapital.co.uk', phone:'+44 7851 032351', canSeePurchasePrice:false, canSkipStages:false, canSendBack:false, admin:false, sees:['Prep for Sale'], dob:'10/11/1981', address:"12 Artic Street, NW5 4DJ", ec1name:"Sister : Wafaa", ec1phone:'07958144125', ec2name:"Family : Anwar", ec2phone:'07886638372', pin:'9220'},
  {id:'ismael', name:'Ismael Al Ameri', role:'Advertising', dept:'Advertising', email:'ismael@autocapital.co.uk', phone:'+44 7851 032351', canSeePurchasePrice:false, canSkipStages:false, canSendBack:false, admin:false, sees:['Prep for Sale'], pin:'7200'},
  {id:'marcin', name:'Marcin Kiljan', role:'Mechanic', dept:'Workshop', email:'marcin@autocapital.co.uk', phone:'+44 7511 697942', canSeePurchasePrice:false, canSkipStages:false, canSendBack:false, admin:false, sees:['Mechanical'], dob:'07/04/1989', address:"17 Church Street, Hemel Hampstead, HP2 5AS", ec1name:"Brother : Stash", ec1phone:'07913821294', ec2name:"Girlfriend : Carolina", ec2phone:'07470325918', pin:'6725'},
  {id:'sia', name:'Sia Vajihi', role:'Mechanic', dept:'Workshop', email:'sia@autocapital.co.uk', phone:'+44 7962 070596', canSeePurchasePrice:false, canSkipStages:false, canSendBack:false, admin:false, sees:['Mechanical'], dob:'05/06/1968', address:"335, Mays Lane, EN5 2QF", ec1name:"Wife", ec1phone:'07773065390', ec2name:"Son : Rosh", ec2phone:'07482716963', pin:'7509'},
  {id:'carlos', name:'Carlos Segovia Ocampos', role:'Mechanic', dept:'Workshop', email:'carlos@autocapital.co.uk', phone:'', canSeePurchasePrice:false, canSkipStages:false, canSendBack:false, admin:false, sees:['Mechanical'], dob:'31/07/1960', address:"5, Wotton Road, Cricklewood, NW2 6PU", ec1name:"Christopher", ec1phone:'07904162181', ec2name:"", ec2phone:'', archived:true, pin:'6014'},
  {id:'bright', name:'Bright Efosa Obahiagbon', role:'Mechanic', dept:'Workshop', email:'bright@autocapital.co.uk', phone:'', canSeePurchasePrice:false, canSkipStages:false, canSendBack:false, admin:false, sees:['Mechanical'], dob:'31/01/1980', address:"Flat 102a, Harrow and Wealdstone, HA3 7AH", ec1name:"Wife", ec1phone:'07404104462', ec2name:"", ec2phone:'', pin:'1980'},
  {id:'iman', name:'Morteza Rahamian', role:'Mechanic', dept:'Workshop', email:'iman@autocapital.co.uk', phone:'+44 7446 622944', canSeePurchasePrice:false, canSkipStages:false, canSendBack:false, admin:false, sees:['Mechanical'], dob:'10/09/1983', address:"Flat 8, Catleden House, 83 Finchley Road, London, NW3 6HX", ec1name:"Sister : Wafaa", ec1phone:'07958144125', ec2name:"", ec2phone:'', pin:'2167'},
  {id:'alvaro', name:'Alvaro', role:'Mechanic', dept:'Workshop', email:'alvaro@autocapital.co.uk', phone:'+44 7941 531948', canSeePurchasePrice:false, canSkipStages:false, canSendBack:false, admin:false, sees:['Mechanical'], archived:true, pin:'9130'},
  {id:'gorgino', name:'Gorginho Barnes', role:'Valeting', dept:'Valeting', email:'gorgino@autocapital.co.uk', phone:'+44 7706 513140', canSeePurchasePrice:false, canSkipStages:false, canSendBack:false, admin:false, sees:['Valeting'], dob:'09/04/1986', address:"3a Watling Avenue, Edgware, HA8 0LQ", ec1name:"Brother in Law : Eric", ec1phone:'07853101133', ec2name:"Sister : Rose", ec2phone:'07521150090', pin:'6565'},
  {id:'fred', name:'Fred', role:'Valeting', dept:'Valeting', email:'fred@autocapital.co.uk', phone:'+44 7494 276826', canSeePurchasePrice:false, canSkipStages:false, canSendBack:false, admin:false, sees:['Valeting'], dob:'14/03/1974', address:"Flat 7, Kenwood Court, 1 Elm wood Crescent, NW9 9AB", ec1name:"Sister", ec1phone:'07518344540', ec2name:"Wife", ec2phone:'07950717526', pin:'4782'},
  {id:'isaac', name:'Isaac', role:'Valeting', dept:'Valeting', email:'isaac@autocapital.co.uk', phone:'+44 7883 387286', canSeePurchasePrice:false, canSkipStages:false, canSendBack:false, admin:false, sees:['Valeting'], dob:'03/03/1985', address:"57 Langham Road, Edgware, HA8 9EH", ec1name:"Sister : Gifty", ec1phone:'07415931253', ec2name:"", ec2phone:'', archived:true, pin:'5733'},
  {id:'ghazi', name:'Ghazi', role:'Valeting', dept:'Valeting', email:'ghazi@autocapital.co.uk', phone:'+44 7393 592364', canSeePurchasePrice:false, canSkipStages:false, canSendBack:false, admin:false, sees:['Valeting'], archived:true, pin:'8475'},
  {id:'kasdin', name:'Kas Din', role:'Advertising', dept:'Advertising', email:'kasdin@autocapital.co.uk', phone:'', canSeePurchasePrice:false, canSkipStages:false, canSendBack:false, admin:false, sees:['Prep for Sale'], dob:'12/03/2002', address:"103, Sudbury Heights Avenue, UB6 0NF", ec1name:"Dad", ec1phone:'07956436106', ec2name:"", ec2phone:'', pin:'9940'},
  {id:'stanislaw', name:'Stash', role:'Pre-Inspection / Intake', dept:'Intake', email:'stash@autocapital.co.uk', phone:'+44 7511 697942', canSeePurchasePrice:false, canSkipStages:false, canSendBack:false, admin:false, desktopAccess:true, sees:['Intake','Bodywork','Dent Repair'], dob:'25/11/1987', address:"41, Tavistock Avenue, UB6 8AW", ec1name:"Wife : Ivona", ec1phone:'07545059336', ec2name:"Brother : Marcin", ec2phone:'07511697942', pin:'3953'},
  {id:'jay', name:'Jay', role:'Dent Repair', dept:'Bodyshop', email:'jay@autocapital.co.uk', phone:'+44 7956 145518', canSeePurchasePrice:false, canSkipStages:false, canSendBack:false, admin:false, sees:['Bodywork','Dent Repair'], pin:'4003'},
  {id:'test1', name:'Test 1', role:'Test User', dept:'Management', email:'limliwenbackup@gmail.com', phone:'', canSeePurchasePrice:true, canSkipStages:true, canSendBack:true, admin:true, sees:'all', pin:'4648'},
  {id:'test2', name:'Test 2', role:'Test User', dept:'Management', email:'calmmotivationalspace@gmail.com', phone:'', canSeePurchasePrice:true, canSkipStages:true, canSendBack:true, admin:true, sees:'all', pin:'2005'},
  {id:'master', name:'CapEye Admin', role:'System Administrator', dept:'Management', email:'hello@capeye.co.uk', phone:'', canSeePurchasePrice:true, canSkipStages:true, canSendBack:true, admin:true, sees:'all', pin:'4719'},
];

// Which stages/sections each HR "sees" token maps to (reference / future use).
var CE_SEES_MAP = {
  all:          'all',
  intake:       ['Intake'],
  bodywork:     ['Bodywork','Dent Repair'],
  dentrepair:   ['Dent Repair'],
  mechanical:   ['Mechanical','External Work'],
  accessories:  ['Accessories'],
  valeting:     ['Valeting'],
  advertising:  ['Prep for Sale'],
  sales:        ['Prep for Sale','Sold']
};

const AC_DEPARTMENTS = [
  {name:"Management",  icon:"👔", color:"#64748b"},
  {name:"Sales",       icon:"🤝", color:"#3b82f6"},
  {name:"Workshop",    icon:"🔧", color:"#ef4444"},
  {name:"Valeting",    icon:"🧹", color:"#10b981"},
  {name:"Advertising", icon:"📢", color:"#8b5cf6"},
  {name:"Finance",     icon:"💰", color:"#a855f7"},
  {name:"Bodyshop",    icon:"🎨", color:"#f97316"},
  {name:"Intake",      icon:"📋", color:"#6366f1"},
];

const AC_WORKFLOW_STAGES = [
  {id:1,  name:"Intake",          dept:"Intake",       color:"#6366f1", assignedTo:"Stanslaw Marzec", handoverTo:"Bodywork",        optional:false},
  {id:2,  name:"Bodywork",        dept:"Bodyshop",     color:"#f97316", assignedTo:"Stanslaw Marzec", handoverTo:"Mechanical",      optional:false},
  {id:3,  name:"Dent Repair",     dept:"Bodyshop",     color:"#fb923c", assignedTo:"Jay (Dentmaster)", handoverTo:"Mechanical",     optional:true},
  {id:4,  name:"Mechanical",      dept:"Workshop",     color:"#ef4444", assignedTo:"Workshop Team",   handoverTo:"External Work",   optional:false},
  {id:5,  name:"External Work",   dept:"Workshop",     color:"#dc2626", assignedTo:"Keith Hardy",     handoverTo:"Valeting",        optional:true},
  {id:6,  name:"Valeting",        dept:"Valeting",     color:"#10b981", assignedTo:"Valeting Team",   handoverTo:"Prep for Sale",   optional:false},
  {id:7,  name:"Prep for Sale",   dept:"Sales",        color:"#8b5cf6", assignedTo:"Sales Team",      handoverTo:"Sold",            optional:false},
  {id:8,  name:"Sold",            dept:"Sales",        color:"#64748b", assignedTo:"Sales Team",      handoverTo:null,              optional:false, tickOnly:true},
];
// Prep for Sale = Advertising + Legal & Docs combined. When it completes the
// vehicle becomes "Ready for Sale" (status) and appears in Inventory and on
// the Dashboard "Ready for Sale" list. Sold is the final tick + handover form.
// NOTE: Test Drive, Ready for Sale and Aftersales removed as stages.
//  - "Ready for Sale" is now a STATUS, auto-set when Advertising completes.
//  - Aftersales is handled by the Aftersales section (not a pipeline stage).
//  - "Sold" is the final tick-only stage (no handover); then the vehicle is
//    in inventory filterable by status = Sold.

// ── STAGE DISPLAY LABELS ───────────────────────────────────────────────
// The INTERNAL stage key stays "Prep for Sale" (used in data, Firestore
// workflowStage, handover maps and existing vehicle records) so nothing
// in-flight breaks. ceStageLabel() is what the user SEES — "Prep for Sale"
// is shown everywhere as "Advertising". Add more remaps here if ever needed.
var CE_STAGE_LABELS = { 'Prep for Sale':'Advertising' };
function ceStageLabel(name){ return (name && CE_STAGE_LABELS[name]) ? CE_STAGE_LABELS[name] : (name||''); }
try { if (typeof window!=='undefined'){ window.CE_STAGE_LABELS=CE_STAGE_LABELS; window.ceStageLabel=ceStageLabel; } } catch(e){}

const AA_INSPECTION_CHECKLIST = {
  "Exterior Condition": ["Bonnet","Front Bumper Grille","Front Panel","Nearside Front Wing","Nearside Front Door","Nearside Rear Wing","Offside Front Wing","Offside Front Door","Offside Rear Wing","Rear Bumper","Rear Panel","Tailgate/Boot","Roof","Glass","Body Damage","Body Panels","Bonnet Catch","Bonnet Hinges","Exterior Trim/Grille","Fuel Filler/Cover/Cap","Bumpers/Number Plates"],
  "Engine": ["Coolant Level/Condition","Coolant Leaks","Turbo/Supercharger","Clutch Fluid","Fuel Pump/Pipes","Antifreeze","Brake Fluid","Engine Oil Level","Cold Starting","Hoses/Pipes","External Leak (Upper Engine)","Auxiliary Belt","Engine Mountings","Noise Level (Cold)","Fuel Injection","Excess Fumes/Smoke"],
  "Electrical Controls": ["Starting System","Battery Condition","Ignition Lock","Side Lights/Running Lights","Instruments","Rear and Number Plate Lights","Rear Brake Lights","Stop Lights","Horn","Indicator/Hazard Lights","Wipers/Washers","Reverse/Fog Lights","Headlights","Auxiliary Lights","Interior Panel Lights","Mirrors (Electrical)","Radio/Aerial","Heater/Fan Controls","Air Conditioning"],
  "Interior": ["Seat Adjustment","Seatbelts","Boot/Tailgate Lock","Steering Wheel Adjustment","Seat Upholstery","Door Fitting Operation","Door Trim Panels","Interior Sills","Door Seals/Hinges","Headlining/Visors","12v Auxiliary Socket","Dash Panel Condition","Illumination Light","Luggage Area Trim","Tool Kit/Puncture Kit","Internal Mirrors"],
  "Front Suspension/Steering": ["Sub-Frames/Mountings","Steering Rack/Box","Spring/Suspension Bars","Dampers (Condition/Leaks)","Tie Bars/Anti-Roll Bars","Wheel Hubs/Bearings","Power Steering Operation","Suspension Arms/Mountings","Steering and Ball Joints","Chassis Members","Pipes/Hoses","Gaiters","Corrosion - Floor/Chassis","Engine Underside Leakage"],
  "Rear Suspension": ["Spring/Suspension Bars","Sub-Frames/Mountings","Bump Stops/Gaiters","Dampers/Bushes","Corrosion - Floor/Chassis","Pipes/Hoses","Location Rods/Fixings","Anti-Roll Bar","Chassis Members","Wheel Hub/Bearings","Suspension Arms/Fixings"],
  "Clutch/Transmission": ["Fluid/Oil Leaks","Backlash","Mountings","Hydraulic System","Propshaft(s)/Fittings","Universal/Sliding Joints","Manual Fluid Level Check","Casings","Cables/Adjustments","Gaiters","Driveshaft Assembly","Linkage (Wear)","Bearings/Supports","Level Warning Message"],
  "Exhaust System": ["Manifold","Pipes","Catalytic Converter","System Condition","Silencer","Heat Shields/Mountings","Joints/Couplings"],
  "Fuel System": ["Tank","Evidence Of Leaks","Breather Pipes","Fuel Lines","Tank Fixings"],
  "Brakes": ["Master Cylinder Security","Handbrake Op/Adjustment","Pipes/Connections","Servo/Power System","Pedal","Flexible Hoses","Fluid Leaks","Handbrake Mechanism","Discs and Pads (If Visible)"],
  "Wheels & Tyres": ["Front RH Condition","Front LH Condition","Rear LH Condition","Rear RH Condition","Spare Wheel Present","Tread Depth FR","Tread Depth FL","Tread Depth RL","Tread Depth RR"],
  "Road Test": ["Final Drive Operation","Road Holding/Stability","Clutch Operation","Engine Performance","Footbrake Operation","Steering Effort","Excess Smoke","Suspension Noise","Warning Light","Gearbox Operation/Noise","General Steering/Handling","Cooling Fan Operation","Engine Noise","Hand/Park Brake","Hot Restarting","Overheating Evidence","Fault Codes Stored"]
};

const AC_KEYS_DATA = [
  {registration:"WV72CVW",make:"CITROEN",model:"DISPATCH",keys:2,location:"Board A - Peg 4",lastChecked:"24/03/2026",status:"In"},
  {registration:"KJ24ZSO",make:"CITROEN",model:"DISPATCH",keys:2,location:"Board A - Peg 7",lastChecked:"23/03/2026",status:"In"},
  {registration:"LG21ABC",make:"FORD",model:"TRANSIT CUSTOM",keys:1,location:"Workshop - Bay 1",lastChecked:"20/03/2026",status:"Out"},
  {registration:"MA19XYZ",make:"MERCEDES",model:"SPRINTER",keys:2,location:"Board B - Peg 2",lastChecked:"24/03/2026",status:"In"},
  {registration:"SB21DEF",make:"VOLKSWAGEN",model:"TRANSPORTER",keys:2,location:"Board A - Peg 12",lastChecked:"22/03/2026",status:"In"},
  {registration:"PE70GHI",make:"VAUXHALL",model:"VIVARO",keys:1,location:"Board B - Peg 8",lastChecked:"21/03/2026",status:"In"},
  {registration:"YK72JKL",make:"RENAULT",model:"TRAFIC",keys:2,location:"Board A - Peg 3",lastChecked:"24/03/2026",status:"In"},
  {registration:"BX73MNP",make:"FORD",model:"TRANSIT",keys:2,location:"Board A - Peg 9",lastChecked:"24/03/2026",status:"In"},
  {registration:"RF66UBC",make:"AUDI",model:"A7",keys:2,location:"Board B - Peg 1",lastChecked:"24/03/2026",status:"In"},
  {registration:"BP21GYK",make:"BMW",model:"3 SERIES",keys:1,location:"External - BPS Motors",lastChecked:"14/03/2026",status:"Out"},
];

// ── LOCATIONS
const AC_LOCATIONS = ["Workshop","Main Yard","Showroom","Off-site","Non-Driveable","External Garage","Bodywork","Reserved / Ordered"];

// ── FAULTS
const AC_FAULTS = ["Engine Fault","Transmission / Gearbox Fault","Clutch Fault","Brakes Fault","Suspension Fault","Steering Fault","Electrical Fault","Battery / Charging Fault","Exhaust / Emissions Fault","DPF / AdBlue Fault","Cooling System Fault","Air Conditioning Fault","Fuel System Fault","Turbocharger Fault","Bodywork / Corrosion","Locks / Security / Keys","Lighting Fault","Interior / Trim Fault","Tyres / Wheels Fault","General Maintenance / Service","Other / Unknown Fault"];

// ── PARTS
const AC_PARTS = ["Air Filter","Cabin Filter","Fuel Filter","Oil Filter","Timing Belt","Timing Chain","Drive Belt","Spark Plug","Glow Plug","Ignition Coil","Battery","Starter Motor","Alternator","Turbocharger","Intercooler","Radiator","Water Pump","Thermostat","Brake Pads","Brake Discs","Caliper","Wheel Bearing","CV Joint","Driveshaft","Shock Absorber","Spring","Tie Rod","Ball Joint","Steering Rack","Clutch Kit","Flywheel","Gearbox Oil","Engine Oil","Coolant","Brake Fluid","Tyres"];

// ── VEHICLE getter
function getVehicles() {
  try { const s=localStorage.getItem('ac_vehicles'); if(s) return JSON.parse(s); } catch(e){}
  return JSON.parse(JSON.stringify(AC_VEHICLES));
}

// ── ROLE / APP-MODE HELPERS (shared by app + platform) ──────────────────
// The four people who get the FULL CapEye app (see everything + Complete Sale).
var CE_FULL_ACCESS_IDS = ['keith','ibrahim','ajay','david'];
function ceIsFullAccess(staff){
  if(!staff) return false;
  var id = (staff.id||'').toLowerCase();
  if (CE_FULL_ACCESS_IDS.indexOf(id) > -1) return true;
  // Also allow explicit admins / management to see the full app.
  return !!staff.admin || staff.dept === 'Management';
}
// The stages/sections a person SEES in the app. Returns 'all' or an array of
// stage names. Full-access people always see all.
function ceStaffSees(staff){
  if(!staff) return [];
  if (ceIsFullAccess(staff)) return 'all';
  if (staff.sees === 'all') return 'all';
  if (Array.isArray(staff.sees) && staff.sees.length) return staff.sees.slice();
  // Fall back to their department's stage(s).
  return ceDeptStages(staff.dept);
}
// Map a department to the workflow stage names it owns.
function ceDeptStages(dept){
  try {
    return (AC_WORKFLOW_STAGES||[]).filter(function(s){ return s.dept===dept; }).map(function(s){ return s.name; });
  } catch(e){ return []; }
}
// The DEPARTMENTS a person's visible stages belong to (for team-handover task
// matching). Derived from `sees` so multi-stage staff match multiple depts.
function ceStaffDepts(staff){
  if(!staff) return [];
  var sees = ceStaffSees(staff);
  if (sees === 'all') { try { return AC_DEPARTMENTS.map(function(d){return d.name;}); } catch(e){ return [staff.dept]; } }
  var depts = {};
  sees.forEach(function(stageName){
    var st = (AC_WORKFLOW_STAGES||[]).find(function(s){ return s.name===stageName; });
    if (st && st.dept) depts[st.dept] = 1;
    if (stageName === 'Accessories') depts['Workshop'] = 1;
  });
  if (staff.dept) depts[staff.dept] = 1;   // always include their home dept
  return Object.keys(depts);
}

// ── WORKFLOW localStorage
function getWorkflow(stockNo) { return JSON.parse(localStorage.getItem('ac_wf_'+stockNo)||'{}'); }
function saveWorkflow(stockNo, data) { localStorage.setItem('ac_wf_'+stockNo, JSON.stringify(data)); }

// ── HANDOVERS
function saveHandover(stockNo, stageId, data) {
  const key='ac_ho_'+stockNo+'_'+stageId;
  localStorage.setItem(key, JSON.stringify({...data, ts:Date.now()}));
}
function getHandover(stockNo, stageId) {
  try { return JSON.parse(localStorage.getItem('ac_ho_'+stockNo+'_'+stageId)||'null'); } catch(e){ return null; }
}

// ── ASSIGN TASK
function assignTask(staffName, stockNo, stageId, stageName, note, vehicle) {
  const alerts = getAlerts();
  alerts.unshift({id:Date.now(),type:'handover',to:staffName,stockNo,stageId,stageName,note,
    vehicle:`${vehicle.registration} ${vehicle.make} ${vehicle.model}`,ts:Date.now(),read:false});
  localStorage.setItem('ac_alerts', JSON.stringify(alerts.slice(0,200)));
}

// ── ALERTS
function getAlerts() { return JSON.parse(localStorage.getItem('ac_alerts')||'[]'); }

// ── FORMAT GBP
function formatGBP(n) {
  if(!n && n!==0) return '—';
  return '£'+Number(n).toLocaleString('en-GB',{minimumFractionDigits:0,maximumFractionDigits:0});
}

// ── HOURS IN STAGE
function hoursInStage(stockNo, stageId) {
  const wf = getWorkflow(stockNo);
  const s = wf[stageId];
  if(!s||!s.startedAt) return 0;
  return Math.round((Date.now()-new Date(s.startedAt).getTime())/3600000);
}

// Real keys board data from eTrack
const KEYS_DATA  = [{"position":"306","reg":"KS21JZN","desc":"","status":"Out","date":"27/01/2026 09:37"},{"position":"304","reg":"ND21WVU","desc":"","status":"In","date":"07/01/2026 10:52"},{"position":"303","reg":"NK71YFP","desc":"","status":"In","date":"07/01/2026 08:03"},{"position":"301","reg":"YC72VUO","desc":"","status":"In","date":"29/10/2025 12:10"},{"position":"290","reg":"RO75HGD","desc":"","status":"In","date":"15/12/2025 12:06"},{"position":"289","reg":"RO75HDU","desc":"","status":"In","date":"06/01/2026 11:59"},{"position":"281","reg":"CN21LRL","desc":"","status":"Out","date":"01/07/2025 13:18"},{"position":"280","reg":"RO75HDN","desc":"","status":"In","date":"06/01/2026 11:58"},{"position":"279","reg":"RO75HDH","desc":"","status":"In","date":"11/12/2025 14:01"},{"position":"278","reg":"RO75HDK","desc":"","status":"In","date":"19/12/2025 09:53"},{"position":"277","reg":"RO73HDE","desc":"","status":"In","date":"11/12/2025 13:36"},{"position":"276","reg":"RO75HDJ","desc":"","status":"In","date":"10/12/2025 09:28"},{"position":"275","reg":"AE74VYX","desc":"","status":"In","date":"12/12/2025 14:15"},{"position":"274","reg":"RO75HDV","desc":"","status":"In","date":"10/12/2025 11:00"},{"position":"273","reg":"ROHFH","desc":"","status":"In","date":"10/12/2025 10:58"},{"position":"272","reg":"RO75HDX","desc":"","status":"In","date":"11/12/2025 12:19"},{"position":"271","reg":"RO75HDL","desc":"","status":"In","date":"10/12/2025 09:22"},{"position":"253","reg":"RF66UBC","desc":"Audi","status":"In","date":"23/10/2025 14:05"},{"position":"252","reg":"LX61YBW","desc":"Chevrolet","status":"In","date":"15/10/2024 09:25"},{"position":"251","reg":"HN16NNL","desc":"Renault","status":"In","date":"26/06/2025 15:55"},{"position":"234","reg":"WP72UYJ","desc":"TRANSIT","status":"Out","date":"23/01/2024 13:34"},{"position":"232","reg":"CA22ZDG","desc":"","status":"Out","date":"13/01/2026 17:58"},{"position":"223","reg":"WO74DPV","desc":"Ford","status":"In","date":"23/01/2026 10:29"},{"position":"220","reg":"HN74OSG","desc":"","status":"In","date":"27/01/2026 16:45"},{"position":"219","reg":"DS72PXC","desc":"","status":"In","date":"16/02/2026 09:14"},{"position":"218","reg":"HK73KPN","desc":"CUSTOM","status":"In","date":"28/05/2025 13:06"},{"position":"217","reg":"HK73KKV","desc":"","status":"In","date":"10/02/2025 16:58"},{"position":"216","reg":"HK73KNY","desc":"CUSTOM","status":"In","date":"29/01/2025 10:58"},{"position":"215","reg":"HK73KPY","desc":"CUSTOM","status":"In","date":"29/01/2025 16:45"},{"position":"214","reg":"WO73NMK","desc":"CUSTOM","status":"In","date":"13/03/2025 08:56"},{"position":"213","reg":"MT71TPY","desc":"","status":"In","date":"14/11/2025 07:57"},{"position":"212","reg":"WO73MXX","desc":"CUSTOM","status":"In","date":"26/02/2025 15:42"},{"position":"211","reg":"HK73KOB","desc":"CUSTOM","status":"In","date":"29/01/2025 16:47"},{"position":"209","reg":"HK73KNS","desc":"","status":"In","date":"31/01/2025 14:07"},{"position":"208","reg":"WO73MZD","desc":"CUSTOM","status":"In","date":"26/02/2025 13:24"},{"position":"206","reg":"WN74RSY","desc":"Transit","status":"In","date":"20/08/2025 15:48"},{"position":"205","reg":"MT71TUU","desc":"","status":"In","date":"17/01/2026 13:22"},{"position":"204","reg":"WR74YAF","desc":"","status":"In","date":"15/10/2025 09:23"},{"position":"203","reg":"HN74OSL","desc":"","status":"In","date":"29/09/2025 14:46"},{"position":"202","reg":"HK73KKY","desc":"CUSTOM","status":"In","date":"23/01/2025 14:59"},{"position":"140","reg":"SL22NZT","desc":"","status":"In","date":"21/01/2026 13:19"},{"position":"139","reg":"MF22RBX","desc":"Maxus","status":"In","date":"29/01/2026 07:29"},{"position":"137","reg":"NX21XDT","desc":"","status":"In","date":"17/12/2025 15:12"},{"position":"136","reg":"NV21TJO","desc":"Maxus","status":"In","date":"21/11/2025 12:16"},{"position":"134","reg":"LL71VKZ","desc":"Maxus","status":"In","date":"21/01/2026 11:23"},{"position":"133","reg":"GY71OYW","desc":"Maxus","status":"In","date":"14/11/2025 13:48"},{"position":"132","reg":"LR22KFY","desc":"Maxus","status":"In","date":"16/01/2026 15:27"},{"position":"131","reg":"WN71BDX","desc":"","status":"In","date":"13/01/2026 08:01"},{"position":"110","reg":"WR23RGO","desc":"","status":"Out","date":"27/11/2025 10:51"},{"position":"109","reg":"ML71GKK","desc":"","status":"In","date":"12/02/2026 13:47"},{"position":"108","reg":"SY71VKV","desc":"","status":"In","date":"13/02/2026 10:43"},{"position":"107","reg":"CA71BKN","desc":"","status":"In","date":"05/02/2026 11:47"},{"position":"105","reg":"BP72VKT","desc":"","status":"In","date":"28/01/2026 13:24"},{"position":"100","reg":"FL55XZK","desc":"TIPPER","status":"In","date":"01/09/2020 11:16"},{"position":"99","reg":"MA71VSZ","desc":"","status":"In","date":"03/02/2026 10:23"},{"position":"98","reg":"LO71JKJ","desc":"","status":"In","date":"11/02/2026 09:09"},{"position":"97","reg":"LO71JHU","desc":"","status":"In","date":"10/02/2026 15:33"},{"position":"96","reg":"SL71LHN","desc":"","status":"In","date":"30/01/2026 12:03"},{"position":"96","reg":"HJ71WDS","desc":"","status":"In","date":"23/02/2026 07:58"},{"position":"95","reg":"BN70WRX","desc":"","status":"In","date":"17/02/2026 12:00"},{"position":"94","reg":"MD71ZWV","desc":"Peugeot","status":"Out","date":"06/02/2026 14:10"},{"position":"93","reg":"DL22DLU","desc":"","status":"Out","date":"23/02/2026 10:23"},{"position":"92","reg":"CK72AVD","desc":"","status":"In","date":"09/02/2026 08:13"},{"position":"91","reg":"MA71WTD","desc":"","status":"In","date":"16/02/2026 09:41"},{"position":"90","reg":"MD22EEO","desc":"","status":"In","date":"08/01/2026 13:31"},{"position":"90","reg":"MA71VRF","desc":"","status":"Out","date":"03/02/2026 11:04"},{"position":"89","reg":"NU64OHS","desc":"RELAY","status":"In","date":"18/10/2022 10:02"},{"position":"89","reg":"ML71GGV","desc":"","status":"In","date":"23/02/2026 14:15"},{"position":"88","reg":"DV71JCJ","desc":"","status":"In","date":"07/01/2026 13:22"},{"position":"88","reg":"KP72ELH","desc":"Ford","status":"In","date":"23/02/2026 14:23"},{"position":"87","reg":"MD71ZXB","desc":"","status":"In","date":"16/02/2026 10:12"},{"position":"87","reg":"EN72GOP","desc":"","status":"Out","date":"23/02/2026 10:00"},{"position":"86","reg":"MW22GSU","desc":"","status":"In","date":"22/01/2026 09:13"},{"position":"86","reg":"YH70LVT","desc":"","status":"In","date":"26/01/2026 12:35"},{"position":"85","reg":"MM22DJX","desc":"","status":"In","date":"10/01/2026 09:06"},{"position":"85","reg":"MT71TTK","desc":"Ford Ranger","status":"In","date":"09/02/2026 12:25"},{"position":"84","reg":"MT22KFP","desc":"","status":"In","date":"29/01/2026 10:15"},{"position":"84","reg":"CV22GUO","desc":"Toyota","status":"In","date":"04/02/2026 07:31"},{"position":"83","reg":"SK70SNU","desc":"","status":"In","date":"06/02/2026 08:09"},{"position":"82","reg":"MD22FEG","desc":"","status":"In","date":"16/02/2026 10:39"},{"position":"81","reg":"MA71XNK","desc":"","status":"In","date":"03/02/2026 08:39"},{"position":"80","reg":"ML22GPE","desc":"Ford","status":"In","date":"26/01/2026 08:34"},{"position":"80","reg":"FT21USM","desc":"","status":"In","date":"23/02/2026 10:09"},{"position":"79","reg":"MA71WNH","desc":"","status":"In","date":"09/02/2026 15:06"},{"position":"79","reg":"LO71JHK","desc":"","status":"In","date":"13/02/2026 13:37"},{"position":"78","reg":"ML22GRF","desc":"","status":"In","date":"29/01/2026 10:20"},{"position":"78","reg":"BW21APZ","desc":"","status":"In","date":"05/02/2026 12:35"},{"position":"77","reg":"WN73CYJ","desc":"","status":"In","date":"18/12/2025 09:24"},{"position":"77","reg":"SY71VZJ","desc":"","status":"In","date":"03/02/2026 09:59"},{"position":"76","reg":"WV73ZVK","desc":"","status":"In","date":"20/10/2025 10:28"},{"position":"76","reg":"EJ72XAV","desc":"","status":"Out","date":"23/02/2026 08:38"},{"position":"75","reg":"MA71VSJ","desc":"","status":"In","date":"17/01/2026 12:46"},{"position":"75","reg":"EN72GDF","desc":"","status":"In","date":"23/02/2026 10:31"},{"position":"74","reg":"BK21HLM","desc":"","status":"In","date":"26/01/2026 08:25"},{"position":"74","reg":"DL22DKO","desc":"","status":"Out","date":"23/02/2026 10:24"},{"position":"73","reg":"CV22HWU","desc":"","status":"In","date":"26/01/2026 08:31"},{"position":"73","reg":"ML71DAU","desc":"","status":"In","date":"29/01/2026 09:45"},{"position":"72","reg":"HX24SVK","desc":"","status":"In","date":"16/10/2025 08:32"},{"position":"72","reg":"CK72AVF","desc":"Maxus","status":"In","date":"12/02/2026 16:20"},{"position":"71","reg":"BK21DFD","desc":"","status":"In","date":"07/01/2026 09:16"},{"position":"71","reg":"SY71VPU","desc":"","status":"In","date":"23/02/2026 16:53"},{"position":"70","reg":"MA71VSX","desc":"","status":"In","date":"07/01/2026 08:45"},{"position":"70","reg":"EJ71CAA","desc":"","status":"In","date":"23/02/2026 16:47"},{"position":"69","reg":"SL22NZN","desc":"Maxus","status":"Out","date":"14/01/2026 16:51"},{"position":"69","reg":"MA71WNV","desc":"","status":"In","date":"09/02/2026 08:35"},{"position":"68","reg":"YR22GXT","desc":"","status":"In","date":"22/01/2026 16:23"},{"position":"68","reg":"MT71TNJ","desc":"Ford","status":"In","date":"13/02/2026 13:36"},{"position":"67","reg":"WN23VCO","desc":"","status":"In","date":"05/12/2025 11:22"},{"position":"67","reg":"LO71JJU","desc":"","status":"In","date":"11/02/2026 13:01"},{"position":"66","reg":"BL70DWW","desc":"","status":"In","date":"26/01/2026 12:10"},{"position":"66","reg":"FE72ZJK","desc":"","status":"In","date":"26/01/2026 14:07"},{"position":"65","reg":"WN73EWE","desc":"","status":"In","date":"21/10/2025 14:09"},{"position":"65","reg":"ML22GOK","desc":"","status":"In","date":"21/01/2026 13:15"},{"position":"64","reg":"WV73YSW","desc":"","status":"In","date":"09/12/2025 15:31"},{"position":"64","reg":"MF71XFG","desc":"","status":"In","date":"17/01/2026 13:17"},{"position":"63","reg":"WN23VBX","desc":"","status":"In","date":"17/11/2025 14:03"},{"position":"63","reg":"EK18OGV","desc":"","status":"In","date":"06/02/2026 08:31"},{"position":"62","reg":"ND21VTZ","desc":"","status":"In","date":"07/01/2026 08:24"},{"position":"62","reg":"KP72ELX","desc":"","status":"In","date":"15/01/2026 13:05"},{"position":"61","reg":"MA71WRT","desc":"","status":"In","date":"03/02/2026 11:36"},{"position":"61","reg":"FY68VVL","desc":"Ford","status":"In","date":"06/02/2026 14:08"},{"position":"60","reg":"ND71ASU","desc":"","status":"In","date":"13/01/2026 18:03"},{"position":"60","reg":"BL71HZH","desc":"","status":"Out","date":"16/02/2026 09:18"},{"position":"59","reg":"WV73YVJ","desc":"Ford","status":"In","date":"03/11/2025 10:55"},{"position":"58","reg":"WR23GFA","desc":"Ford","status":"In","date":"28/11/2025 16:13"},{"position":"58","reg":"CV22ODG","desc":"Toyota","status":"Out","date":"03/02/2026 11:04"},{"position":"57","reg":"ML22GOP","desc":"","status":"In","date":"13/02/2026 13:12"},{"position":"56","reg":"WV73YWA","desc":"Ford","status":"In","date":"06/11/2025 13:37"},{"position":"55","reg":"CV22OGJ","desc":"","status":"In","date":"24/01/2026 11:05"},{"position":"55","reg":"WV73ZHL","desc":"","status":"In","date":"27/01/2026 16:24"},{"position":"54","reg":"WV73ZJK","desc":"Ford","status":"In","date":"14/11/2025 08:53"},{"position":"53","reg":"WN73EXA","desc":"","status":"In","date":"19/12/2025 12:52"},{"position":"52","reg":"EO22KYP","desc":"Ford","status":"In","date":"13/11/2025 12:53"},{"position":"51","reg":"FL19NMA","desc":"Ford","status":"Out","date":"24/11/2025 15:33"},{"position":"51","reg":"MA71VUF","desc":"","status":"In","date":"07/02/2026 09:17"},{"position":"50","reg":"LJ23GTK","desc":"","status":"In","date":"23/01/2026 09:36"},{"position":"49","reg":"EX71YHE","desc":"Ford","status":"In","date":"04/02/2026 07:13"},{"position":"48","reg":"YT70YWC","desc":"Ford","status":"In","date":"05/02/2026 10:50"},{"position":"47","reg":"WV73YPJ","desc":"","status":"Out","date":"29/01/2026 15:17"},{"position":"47","reg":"ML22GPX","desc":"","status":"In","date":"02/02/2026 12:35"},{"position":"46","reg":"MA71VPJ","desc":"","status":"In","date":"06/02/2026 08:03"},{"position":"46","reg":"KS71NZA","desc":"Vito","status":"Out","date":"18/02/2026 16:03"},{"position":"45","reg":"MA71WTG","desc":"","status":"In","date":"03/02/2026 09:22"},{"position":"44","reg":"MA71VSP","desc":"","status":"In","date":"07/02/2026 09:25"},{"position":"43","reg":"BD23FVM","desc":"","status":"In","date":"10/02/2026 16:21"},{"position":"43","reg":"CV22LVJ","desc":"","status":"Out","date":"18/02/2026 11:40"},{"position":"42","reg":"WN73DDZ","desc":"","status":"In","date":"24/11/2025 11:36"},{"position":"41","reg":"MA71XPT","desc":"","status":"In","date":"03/02/2026 18:36"},{"position":"41","reg":"MM21YGA","desc":"Ford","status":"Out","date":"17/02/2026 17:23"},{"position":"40","reg":"BT73NLX","desc":"","status":"In","date":"28/10/2025 15:25"},{"position":"39","reg":"BT73NNB","desc":"","status":"Out","date":"28/10/2025 15:26"},{"position":"38","reg":"ND70MTF","desc":"","status":"In","date":"13/01/2026 08:54"},{"position":"37","reg":"BL71WNZ","desc":"","status":"In","date":"07/01/2026 15:27"},{"position":"36","reg":"GY71OYB","desc":"Maxus","status":"In","date":"08/12/2025 15:58"},{"position":"35","reg":"GU20RZN","desc":"Ford","status":"In","date":"21/01/2026 09:06"},{"position":"34","reg":"FE72ZJX","desc":"","status":"In","date":"22/01/2026 08:53"},{"position":"34","reg":"DL22DTK","desc":"","status":"In","date":"23/02/2026 07:19"},{"position":"33","reg":"FN72ONJ","desc":"","status":"In","date":"30/01/2026 08:33"},{"position":"33","reg":"MA71VRM","desc":"","status":"Out","date":"09/02/2026 08:54"},{"position":"32","reg":"FL72AZG","desc":"","status":"In","date":"30/01/2026 08:53"},{"position":"32","reg":"WR23PZS","desc":"Ford","status":"Out","date":"24/02/2026 06:47"},{"position":"31","reg":"LL71AHJ","desc":"Mercedes","status":"In","date":"20/01/2026 17:10"},{"position":"30","reg":"FE72ZJU","desc":"","status":"In","date":"13/02/2026 08:18"},{"position":"30","reg":"DL22DOU","desc":"","status":"In","date":"23/02/2026 09:40"},{"position":"29","reg":"LX72BVO","desc":"VW","status":"In","date":"26/01/2026 15:56"},{"position":"29","reg":"MA71WRR","desc":"","status":"Out","date":"09/02/2026 07:53"},{"position":"28","reg":"FN72OXP","desc":"VW","status":"In","date":"12/01/2026 10:57"},{"position":"27","reg":"DK72ZWM","desc":"","status":"In","date":"11/12/2025 12:28"},{"position":"27","reg":"LF22ZRE","desc":"","status":"Out","date":"12/02/2026 10:54"},{"position":"26","reg":"DK72ZWY","desc":"Man","status":"In","date":"23/01/2026 11:20"},{"position":"26","reg":"BX69LLV","desc":"Ford","status":"Out","date":"20/02/2026 13:57"},{"position":"25","reg":"LX72BVK","desc":"","status":"In","date":"27/11/2025 11:55"},{"position":"25","reg":"NG21CZR","desc":"","status":"In","date":"07/01/2026 10:45"},{"position":"24","reg":"DK72ZWV","desc":"","status":"In","date":"25/11/2025 14:54"},{"position":"24","reg":"ND21VOV","desc":"","status":"Out","date":"08/01/2026 13:45"},{"position":"23","reg":"LX22CFE","desc":"","status":"In","date":"11/12/2025 12:44"},{"position":"23","reg":"YT70USD","desc":"Ford","status":"In","date":"14/01/2026 14:31"},{"position":"22","reg":"FE72ZKD","desc":"","status":"In","date":"24/01/2026 10:59"},{"position":"22","reg":"HV74CYB","desc":"","status":"In","date":"28/01/2026 13:29"},{"position":"21","reg":"GY73NDN","desc":"","status":"In","date":"11/11/2025 10:41"},{"position":"21","reg":"CV22OWA","desc":"","status":"In","date":"09/02/2026 08:50"},{"position":"20","reg":"DK72ZWJ","desc":"Man","status":"In","date":"20/01/2026 14:48"},{"position":"19","reg":"LX23CKC","desc":"","status":"In","date":"25/11/2025 14:20"},{"position":"19","reg":"NK70XLP","desc":"Mercedes","status":"In","date":"05/02/2026 10:16"},{"position":"18","reg":"MA71WMU","desc":"","status":"In","date":"17/01/2026 13:40"},{"position":"17","reg":"WV72TFE","desc":"","status":"In","date":"13/02/2026 07:52"},{"position":"16","reg":"LO71JHL","desc":"MAXUS","status":"In","date":"05/02/2026 10:14"},{"position":"15","reg":"RX69KPT","desc":"Ford","status":"In","date":"24/12/2025 07:33"},{"position":"14","reg":"FP22YDB","desc":"VW","status":"In","date":"30/01/2026 15:14"},{"position":"13","reg":"DK72ZWN","desc":"Man","status":"In","date":"12/01/2026 12:01"},{"position":"12","reg":"BA68WSL","desc":"Ford","status":"In","date":"19/01/2026 14:22"},{"position":"11","reg":"DN23WBK","desc":"","status":"In","date":"17/02/2026 09:33"},{"position":"10","reg":"SK70SMO","desc":"","status":"In","date":"28/01/2026 09:30"},{"position":"10","reg":"WT19PUY","desc":"Ford","status":"In","date":"12/02/2026 17:26"},{"position":"9","reg":"GY71OZN","desc":"Maxus","status":"In","date":"14/11/2025 13:47"},{"position":"9","reg":"WM72XTK","desc":"","status":"In","date":"22/12/2025 13:48"},{"position":"8","reg":"KN72PUK","desc":"","status":"In","date":"10/04/2025 13:49"},{"position":"8","reg":"BW19UNS","desc":"Ford","status":"In","date":"19/01/2026 14:20"},{"position":"7","reg":"NL71WCJ","desc":"","status":"In","date":"27/01/2026 16:20"},{"position":"7","reg":"CV22GUA","desc":"Toyota","status":"In","date":"06/02/2026 14:06"},{"position":"6","reg":"YR17NWZ","desc":"CUSTOM","status":"In","date":"17/09/2020 09:22"},{"position":"6","reg":"CX70GZF","desc":"Ford","status":"In","date":"10/02/2026 15:42"},{"position":"5","reg":"DY21JZD","desc":"Vauxhall","status":"In","date":"12/01/2026 13:59"},{"position":"5","reg":"LA23DNJ","desc":"Ford","status":"In","date":"09/02/2026 17:32"},{"position":"4","reg":"ND21DVK","desc":"","status":"In","date":"10/01/2026 09:20"},{"position":"4","reg":"EO72HTA","desc":"","status":"In","date":"19/02/2026 11:47"},{"position":"3","reg":"MA71VPW","desc":"","status":"In","date":"19/01/2026 12:04"},{"position":"3","reg":"RO75HFE","desc":"","status":"In","date":"21/01/2026 10:44"},{"position":"2","reg":"LL71VKU","desc":"","status":"In","date":"21/01/2026 10:09"},{"position":"1","reg":"LR71KYP","desc":"Maxus","status":"In","date":"28/01/2026 07:20"},{"position":"0","reg":"BT17SZR","desc":"CUSTOM LOAN VAN","status":"Out","date":"03/11/2020 14:46"},{"position":"0","reg":"WV67SSJ","desc":"LOAN VAN","status":"Out","date":"01/09/2020 11:11"},{"position":"0","reg":"KX71OSG","desc":"SPRINTER","status":"Out","date":"23/03/2023 13:10"},{"position":"0","reg":"08BE617C","desc":"","status":"Out","date":"18/07/2023 08:39"},{"position":"0","reg":"BK20XHT","desc":"BK20XHT","status":"Out","date":"18/07/2023 17:26"},{"position":"0","reg":"WM70UNJ","desc":"","status":"Out","date":"21/10/2023 11:23"},{"position":"0","reg":"VE21XBU","desc":"VIVARO","status":"Out","date":"31/07/2024 11:32"},{"position":"0","reg":"KN71YLY","desc":"041A1C6C75","status":"Out","date":"05/08/2024 16:13"},{"position":"0","reg":"HV22VPF","desc":"","status":"Out","date":"04/09/2024 07:11"},{"position":"0","reg":"WO23MXA","desc":"","status":"Out","date":"11/11/2024 12:32"},{"position":"0","reg":"GJ71ZCT","desc":"PEUGEOT","status":"Out","date":"15/11/2024 11:18"},{"position":"0","reg":"HK73KLV","desc":"CUSTOM","status":"Out","date":"22/01/2025 11:07"},{"position":"0","reg":"GY69WNR","desc":"Merc","status":"Out","date":"13/03/2025 16:34"},{"position":"0","reg":"LR22KGV","desc":"","status":"Out","date":"14/03/2025 12:01"},{"position":"0","reg":"GV73PDO","desc":"CRAFTER","status":"Out","date":"29/04/2025 08:50"},{"position":"0","reg":"HV22FMY","desc":"TRANSIT","status":"Out","date":"06/05/2025 08:10"},{"position":"0","reg":"FX70KXZ","desc":"","status":"Out","date":"07/05/2025 15:22"},{"position":"0","reg":"CR67KTP","desc":"Boxer","status":"Out","date":"19/05/2025 08:52"},{"position":"0","reg":"LS71CXH","desc":"","status":"Out","date":"27/05/2025 07:31"},{"position":"0","reg":"SK20YVS","desc":"Transit","status":"Out","date":"29/05/2025 12:53"},{"position":"0","reg":"HV21YFK","desc":"Transit","status":"Out","date":"06/06/2025 12:22"},{"position":"0","reg":"SL22NYF","desc":"Maxus","status":"Out","date":"24/06/2025 07:53"},{"position":"0","reg":"LR22KGJ","desc":"","status":"Out","date":"03/07/2025 15:08"},{"position":"0","reg":"LN20PKF","desc":"","status":"Out","date":"05/07/2025 15:43"},{"position":"0","reg":"LR71KYU","desc":"","status":"Out","date":"11/07/2025 05:07"},{"position":"0","reg":"YE21NYZ","desc":"","status":"Out","date":"21/07/2025 12:17"},{"position":"0","reg":"CV22LFB","desc":"","status":"Out","date":"13/08/2025 14:19"},{"position":"0","reg":"CV68BYT","desc":"Ford","status":"Out","date":"14/08/2025 09:58"},{"position":"0","reg":"NU69FBD","desc":"Peugeot","status":"Out","date":"26/08/2025 10:27"},{"position":"0","reg":"DY21KBK","desc":"Vauxhall","status":"Out","date":"26/09/2025 10:09"},{"position":"0","reg":"WV73YSU","desc":"Ford","status":"Out","date":"12/11/2025 13:38"},{"position":"0","reg":"DK72ZWU","desc":"","status":"Out","date":"19/11/2025 13:33"},{"position":"0","reg":"LV10CVL","desc":"Saab","status":"Out","date":"24/11/2025 09:01"},{"position":"0","reg":"DK72ZXB","desc":"Man","status":"Out","date":"03/12/2025 15:00"},{"position":"0","reg":"AE13VFY","desc":"Toyota","status":"Out","date":"30/12/2025 14:23"},{"position":"0","reg":"MA71VUN","desc":"","status":"Out","date":"08/01/2026 15:34"},{"position":"0","reg":"DN71CGV","desc":"","status":"Out","date":"10/01/2026 12:04"},{"position":"0","reg":"AF72CYP","desc":"","status":"Out","date":"13/01/2026 07:53"},{"position":"0","reg":"CF71SYY","desc":"","status":"Out","date":"13/01/2026 13:30"},{"position":"0","reg":"LL71YMZ","desc":"","status":"Out","date":"14/01/2026 15:24"},{"position":"0","reg":"LO71JHE","desc":"","status":"Out","date":"15/01/2026 13:03"},{"position":"0","reg":"CA22ZNE","desc":"","status":"Out","date":"15/01/2026 13:20"},{"position":"0","reg":"CK72AVE","desc":"","status":"Out","date":"15/01/2026 13:44"},{"position":"0","reg":"YH73VXM","desc":"","status":"Out","date":"15/01/2026 14:09"},{"position":"0","reg":"WV73YSA","desc":"","status":"Out","date":"16/01/2026 11:18"},{"position":"0","reg":"FE72ZJN","desc":"","status":"Out","date":"21/01/2026 13:17"},{"position":"0","reg":"AF72CXG","desc":"","status":"Out","date":"26/01/2026 09:26"},{"position":"0","reg":"WT21LZN","desc":"","status":"Out","date":"28/01/2026 13:28"},{"position":"0","reg":"LR71KYS","desc":"","status":"Out","date":"29/01/2026 16:34"},{"position":"0","reg":"FE72ZJZ","desc":"","status":"Out","date":"30/01/2026 13:59"},{"position":"0","reg":"WV73YVL","desc":"","status":"Out","date":"30/01/2026 14:13"},{"position":"0","reg":"LL71DZH","desc":"","status":"Out","date":"02/02/2026 13:53"},{"position":"0","reg":"LO71JJE","desc":"Maxus","status":"Out","date":"02/02/2026 16:42"},{"position":"0","reg":"HV22WHK","desc":"","status":"Out","date":"04/02/2026 19:15"},{"position":"0","reg":"MA71VUT","desc":"","status":"Out","date":"05/02/2026 14:08"},{"position":"0","reg":"BL70DNY","desc":"","status":"Out","date":"06/02/2026 08:43"},{"position":"0","reg":"FE72ZJU","desc":"VW","status":"Out","date":"06/02/2026 12:30"},{"position":"0","reg":"ML22GRK","desc":"","status":"Out","date":"07/02/2026 09:55"},{"position":"0","reg":"BK71OGM","desc":"","status":"Out","date":"09/02/2026 10:03"},{"position":"0","reg":"WD74DWV","desc":"","status":"Out","date":"10/02/2026 12:14"},{"position":"0","reg":"WV73ZWA","desc":"","status":"Out","date":"11/02/2026 13:24"},{"position":"0","reg":"WN73CZE","desc":"","status":"Out","date":"11/02/2026 13:33"},{"position":"0","reg":"KJ24ZSO","desc":"Citroen","status":"Out","date":"11/02/2026 16:42"},{"position":"0","reg":"LO71JJL","desc":"","status":"Out","date":"12/02/2026 14:00"},{"position":"0","reg":"WR23PZP","desc":"","status":"Out","date":"13/02/2026 08:51"},{"position":"0","reg":"WR23PXV","desc":"","status":"Out","date":"13/02/2026 13:57"},{"position":"0","reg":"WN73EXV","desc":"","status":"Out","date":"13/02/2026 16:15"},{"position":"0","reg":"BL21RTV","desc":"","status":"Out","date":"16/02/2026 09:50"},{"position":"0","reg":"LO71JHX","desc":"","status":"Out","date":"16/02/2026 13:14"},{"position":"0","reg":"WN23VBV","desc":"","status":"Out","date":"16/02/2026 14:36"},{"position":"0","reg":"WN23AWY","desc":"Ford","status":"Out","date":"16/02/2026 15:04"},{"position":"0","reg":"LA16GSO","desc":"","status":"Out","date":"17/02/2026 08:17"},{"position":"0","reg":"BL71NKT","desc":"","status":"Out","date":"17/02/2026 09:46"},{"position":"0","reg":"EN73YTC","desc":"","status":"Out","date":"17/02/2026 10:00"},{"position":"0","reg":"MD71ZXE","desc":"","status":"Out","date":"17/02/2026 13:11"},{"position":"0","reg":"LR22JZW","desc":"Maxus","status":"Out","date":"17/02/2026 15:08"},{"position":"0","reg":"WV73YVS","desc":"","status":"Out","date":"18/02/2026 15:59"},{"position":"0","reg":"MJ22YMD","desc":"","status":"Out","date":"18/02/2026 16:34"},{"position":"0","reg":"LL71JVD","desc":"Mercedes","status":"Out","date":"19/02/2026 14:32"},{"position":"0","reg":"NV21LOH","desc":"Maxus","status":"Out","date":"20/02/2026 13:05"},{"position":"0","reg":"DL22DKY","desc":"","status":"Out","date":"23/02/2026 09:47"},{"position":"0","reg":"EK72WPR","desc":"","status":"Out","date":"23/02/2026 10:36"},{"position":"0","reg":"LN71UEP","desc":"Mercedes","status":"Out","date":"23/02/2026 14:41"},{"position":"0","reg":"EK21MOA","desc":"","status":"Out","date":"24/02/2026 07:15"},{"position":"0","reg":"SL22NYK","desc":"","status":"Out","date":"24/02/2026 10:21"},{"position":"0","reg":"LR21ZDY","desc":"Maxus","status":"Out","date":"24/02/2026 12:57"},{"position":"0","reg":"MD71ZWW","desc":"","status":"Out","date":"24/02/2026 15:18"},{"position":"0","reg":"WR23PKZ","desc":"","status":"Out","date":"24/02/2026 15:40"}];

// ════════════════════════════════════════════════════════════════════════
// CANONICAL STOCK COUNTS — one definition used by EVERY page (dashboard,
// workflow, inventory, analytics) so the numbers always match.
//
//   Total       = every live (non-archived) vehicle in the list
//   Sold        = status 'Sold' OR workflowStage 'Sold'
//   Reserved    = status 'Reserved' (and not sold)
//   Off-site    = status Off-site / In Transit (and not sold/reserved)
//   In Stock    = everything else that is physically ours and being prepped
//                 (i.e. Total − Sold − Reserved − Off-site)
//   Ready       = workflowStage 'Ready for Sale' (subset of In Stock)
//
// Every vehicle falls into exactly ONE of: Sold / Reserved / Off-site / In Stock,
// so the four always sum to Total. "Ready" and the per-stage buckets are
// sub-views of In Stock and are NOT added on top.
// ════════════════════════════════════════════════════════════════════════
function ceStockCounts(list){
  var v = Array.isArray(list) ? list : [];
  var c = { total:0, sold:0, reserved:0, offsite:0, inStock:0, ready:0, prep:0, byStage:{} };
  v.forEach(function(x){
    var st = String(x.status||'').toLowerCase();
    var stage = x.workflowStage || '';
    c.total++;
    if (st==='sold' || stage==='Sold') { c.sold++; return; }
    if (st==='reserved' || st.indexOf('reserv')>-1) { c.reserved++; return; }
    if (st.indexOf('off')>-1 || st.indexOf('transit')>-1) { c.offsite++; return; }
    // otherwise it's live in-stock being prepared
    c.inStock++;
    if (stage==='Ready for Sale' || st==='ready for sale') c.ready++;
    if (stage==='Prep for Sale') c.prep++;
    if (stage) c.byStage[stage] = (c.byStage[stage]||0)+1;
  });
  return c;
}

// ════════════════════════════════════════════════════════════════════════
// CANONICAL LIVE VEHICLE LIST — the single base list every page should count
// from, so totals match. Loads imported stock (ac_vehicles) or baked stock,
// merges in-app additions (deduped by stock no / reg), and DROPS archived /
// deleted vehicles. Pages with live Firestore status (dashboard, inventory)
// overlay that on top; others use this directly.
// ════════════════════════════════════════════════════════════════════════
function ceLiveVehicles(){
  var base;
  try { base = (typeof getVehicles==='function') ? getVehicles() : null; } catch(e){ base=null; }
  if (!base || !base.length) { try { base = JSON.parse(JSON.stringify(AC_VEHICLES)); } catch(e){ base=[]; } }
  else { try { base = JSON.parse(JSON.stringify(base)); } catch(e){ base = base.slice(); } }
  try {
    var seen={}; base.forEach(function(v){ if(v.stockNo) seen[v.stockNo]=1; if(v.registration) seen[(v.registration||'').toUpperCase()]=1; });
    JSON.parse(localStorage.getItem('ce_vehicle_additions')||'[]').forEach(function(a){
      var reg=(a.registration||a._id||'').toUpperCase(), st=a.stockNo;
      if ((st&&seen[st])||(reg&&seen[reg])) return; base.push(a); if(st)seen[st]=1; if(reg)seen[reg]=1;
    });
  } catch(e){}
  // Overlay the SAME live stage + status that getLiveVehicles() applies, so the
  // department donut, the dept tabs and every KPI read one identical picture.
  // (Without this the donut saw stale stages and everything looked like Intake.)
  base = base.map(function(v){
    try {
      if (typeof getLiveStage==='function'){
        var live = getLiveStage(v.stockNo);
        if (live){ v.workflowStage = live.name; if (live.enteredAt) v.stageStarted = live.enteredAt; }
      }
      if (typeof LIVE_STATUS_BY_REG!=='undefined'){
        var ls = LIVE_STATUS_BY_REG[(v.registration||'').toUpperCase()];
        if (ls){ v.status = ls; if (ls==='Sold') v.workflowStage='Sold'; }
      }
    } catch(e){}
    return v;
  });
  // Drop archived / deleted vehicles from every count.
  base = base.filter(function(v){ return !(v.archived || /archiv/i.test(v.status||'')); });
  return base;
}

// ══════════════════════════════════════════════════════════════════════
// CAPEYE V2 — DEPARTMENT PIPELINE (replaces workflow stages)
// Each vehicle lives in ONE department and is that department's liability
// until handed to the next. Off-site is a parallel state (bodywork/dent/
// external collapse into it). `order` defines the pipeline flow.
// (Named AC_DEPT_FLOW to avoid clashing with the existing AC_DEPARTMENTS
//  staff-department list used elsewhere.)
// ══════════════════════════════════════════════════════════════════════
var AC_DEPT_FLOW = [
  { key:'Intake',      label:'Intake',      order:1, color:'#6366f1',
    people:['Stash','Ibrahim Ata','David Lupu','Keith Hardy','Kas Din'] },
  { key:'PDI',         label:'PDI',         order:2, color:'#0ea5e9',
    people:['Morteza Rahamian','David Lupu'] },
  { key:'Workshop',    label:'Workshop',    order:3, color:'#ef4444',
    people:['David Lupu','Sia Vajihi','Bright Efosa Obahiagbon','Marcin Kiljan'] },
  { key:'Valeting',    label:'Valeting',    order:4, color:'#10b981',
    people:['Gorginho Barnes','Fred','Kas Din'] },
  { key:'Advertising', label:'Advertising', order:5, color:'#8b5cf6',
    people:['Mustafa Naama','Kas Din'] },
  { key:'Sales',       label:'Sales',       order:6, color:'#003DA5',
    people:['Ibrahim Ata','Keith Hardy','Haider Ahmed','Moamel Al Ameri','Germaine Dua'] },
];
var AC_DEPT_STATES = { OFFSITE:'Off-site', READY:'Ready for Sale', SOLD:'Sold' };

function ceDept(key){ return AC_DEPT_FLOW.find(function(d){ return d.key===key; }) || null; }
function ceDeptLabel(key){ var d=ceDept(key); if(d) return d.label;
  if(key===AC_DEPT_STATES.OFFSITE) return 'Off-site';
  if(key===AC_DEPT_STATES.READY) return 'Ready for Sale';
  if(key===AC_DEPT_STATES.SOLD) return 'Sold'; return (key||''); }
function ceDeptColor(key){ var d=ceDept(key); if(d) return d.color;
  if(key===AC_DEPT_STATES.OFFSITE) return '#d97706';
  if(key===AC_DEPT_STATES.READY) return '#0891b2';
  if(key===AC_DEPT_STATES.SOLD) return '#64748b'; return '#64748b'; }
function ceDeptOrder(key){ var d=ceDept(key); return d?d.order:99; }
function ceNextDept(key){ var d=ceDept(key); if(!d) return null;
  return AC_DEPT_FLOW.find(function(x){ return x.order===d.order+1; }) || {key:AC_DEPT_STATES.READY,label:'Ready for Sale'}; }
function ceDeptPeople(key){ var d=ceDept(key); return d?d.people.slice():[]; }
function cePersonDepts(name){ return AC_DEPT_FLOW.filter(function(d){ return d.people.indexOf(name)>-1; }).map(function(d){ return d.key; }); }
function ceStageToDept(stage){
  if(!stage) return 'Intake'; var s=String(stage);
  if(s==='Intake') return 'Intake';
  if(s==='Bodywork'||s==='Dent Repair'||s==='External Work') return AC_DEPT_STATES.OFFSITE;
  if(s==='PDI') return 'PDI';
  if(s==='Mechanical'||s==='Checklist') return 'Workshop';
  if(s==='Valeting') return 'Valeting';
  if(s==='Prep for Sale'||s==='Advertising') return 'Advertising';
  if(s==='Ready for Sale') return AC_DEPT_STATES.READY;
  if(s==='Sold') return AC_DEPT_STATES.SOLD;
  if(ceDept(s)) return s;
  return 'Intake';
}
function ceVehicleDept(v){
  if(!v) return 'Intake';
  if(v.department) return v.department;
  if(v.offsite || /off.?site/i.test(v.status||'')) return AC_DEPT_STATES.OFFSITE;
  return ceStageToDept(v.workflowStage);
}
// Inverse of ceStageToDept: a representative workflowStage for each department,
// so a manual department move still writes a coherent stage for the stage-based
// screens. Terminal states (Ready/Sold/Off-site) are handled by the caller.
function ceDeptToStage(dept){
  switch(dept){
    case 'Intake':      return 'Intake';
    case 'PDI':         return 'PDI';
    case 'Workshop':    return 'Mechanical';
    case 'Valeting':    return 'Valeting';
    case 'Advertising': return 'Advertising';
    case 'Sales':       return 'Prep for Sale';
    case AC_DEPT_STATES.READY:   return 'Ready for Sale';
    case AC_DEPT_STATES.SOLD:    return 'Sold';
    default: return null;
  }
}

// ── DEPARTMENT JOB SYNC (V2) ──────────────────────────────────────────
// When a vehicle is placed in a department, make sure that department's team
// sees it in their app. Creates ONE shared job per vehicle+department (keyed
// deterministically so moving the same van doesn't spawn duplicates). Moving
// the van to a new department supersedes the old job on the next render.
function ceAssignDeptJob(v, dept){
  try {
    if (!v || !dept || typeof CE_JOBS==='undefined' || !CE_JOBS.upsert) return;
    // Terminal states don't need a working job card.
    if (dept===AC_DEPT_STATES.SOLD || dept===AC_DEPT_STATES.READY) return;
    var reg = v.registration || '';
    var stock = v.stockNo || reg;
    if (!stock) return;
    var id = 'dept_' + String(stock).replace(/[^a-z0-9]+/gi,'') + '_' + String(dept).toLowerCase().replace(/[^a-z0-9]+/g,'');
    // Don't clobber a job the team has already started or completed.
    try {
      var existing = (CE_JOBS.all ? CE_JOBS.all() : []).find(function(j){ return j.id===id; });
      if (existing && (existing.startedAt || existing.status==='done')) return;
    } catch(e){}
    CE_JOBS.upsert({
      id: id,
      stockNo: stock,
      reg: reg,
      stageName: dept,
      title: dept + ' — ' + (reg || stock),
      note: '',
      jobType: 'dept',
      assignedTo: v.assignedTo || '',       // a specific person if one was set…
      assignedToDept: dept,                  // …otherwise the whole department sees it
      assignedBy: (typeof getCurrentUser==='function' ? (getCurrentUser().name||'') : ''),
      priority: v.urgent ? 'Urgent' : 'Normal',
      status: 'pending',
      vehicle: ((v.make||'')+' '+(v.model||'')).trim(),
      startedAt: null,
      assignedAt: Date.now(),
      completedAt: null,
      createdAt: Date.now()
    });
  } catch(e){ /* best-effort */ }
}
