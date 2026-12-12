function enable([c,e,v]){ return [c,1,v*c]; }

function enableNeutral([c,e,v]){ return [c,1,v]; }

function repair([c,e,v]){ return [v,e,v]; }

function response([c,e,v]){ return c*e*v; }

export { enable, enableNeutral, repair, response };

const states=[];
for(let c=0;c<2;c++)for(let e=0;e<2;e++)for(let v=0;v<2;v++)states.push([c,e,v]);
const initial=[0,0,1];
const repairThenEnable=enable(repair(initial));
const enableThenRepair=repair(enable(initial));
const neutralChecks=states.map(x=>JSON.stringify(enableNeutral(repair(x)))===JSON.stringify(repair(enableNeutral(x))));
const cases=[
  {
    "id": "ENABLES_PRESERVED_CAPACITY",
    "cBefore": 1,
    "cAfter": 1,
    "eBefore": 0,
    "eAfter": 1,
    "bypass": 0,
    "yBefore": 0,
    "yAfter": 1
  },
  {
    "id": "IMPAIRED_WITHOUT_REPAIR",
    "cBefore": 0,
    "cAfter": 0,
    "eBefore": 0,
    "eAfter": 1,
    "bypass": 0,
    "yBefore": 0,
    "yAfter": 0
  },
  {
    "id": "SUPPLY_ALSO_REPAIRS",
    "cBefore": 0,
    "cAfter": 1,
    "eBefore": 0,
    "eAfter": 1,
    "bypass": 0,
    "yBefore": 0,
    "yAfter": 1
  },
  {
    "id": "COMPENSATING_BYPASS",
    "cBefore": 0,
    "cAfter": 0,
    "eBefore": 0,
    "eAfter": 1,
    "bypass": 1,
    "yBefore": 0,
    "yAfter": 1
  }
];
const checks={
 counterexampleRepairFirst:JSON.stringify(repairThenEnable)==="[1,1,1]"&&response(repairThenEnable)===1,
 counterexampleEnableFirst:JSON.stringify(enableThenRepair)==="[0,1,0]"&&response(enableThenRepair)===0,
 neutralEnableCommutesOnAllBinaryStates:neutralChecks.every(Boolean),
 fourComparisonsMatchDeclaredEquation:cases.every(x=>x.eBefore*x.cBefore===x.yBefore&&x.eAfter*Math.max(x.cAfter,x.bypass)===x.yAfter),
 identicalRecoveryDoesNotIdentifyInitialCapacity:cases[0].yAfter===cases[2].yAfter&&cases[0].cBefore!==cases[2].cBefore,
 compensationLeavesLocalCapacityAbsent:cases[3].yAfter===1&&cases[3].cAfter===0
};
console.log(JSON.stringify({initial,repairThenEnable,enableThenRepair,checks,all_passed:Object.values(checks).every(Boolean)},null,2));
if(!Object.values(checks).every(Boolean))process.exitCode=1;
