function finiteCheck() {
  const vertices=["a","b","c","d"];
  const pairs=[];for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)pairs.push([vertices[i],vertices[j]]);
  function allPartitions(items){
    if(items.length===0)return [[]];
    const [first,...rest]=items;const result=[];
    for(const blocks of allPartitions(rest)){
      result.push([[first],...blocks.map(b=>b.slice())]);
      for(let i=0;i<blocks.length;i++)result.push(blocks.map((b,j)=>j===i?[first,...b]:b.slice()));
    }return result;
  }
  const partitions=allPartitions(vertices);
  function subset(mask,items){return items.filter((_,i)=>(mask&(1<<i))!==0);}
  function closureOK(equalities,distinctions){
    const adjacency=new Map(vertices.map(v=>[v,new Set([v])]));
    for(const[a,b]of equalities){adjacency.get(a).add(b);adjacency.get(b).add(a);}
    const components=new Map();
    for(const start of vertices){
      const reached=new Set([start]),pending=[start];
      while(pending.length){const v=pending.pop();for(const neighbor of adjacency.get(v))if(!reached.has(neighbor)){reached.add(neighbor);pending.push(neighbor);}}
      components.set(start,reached);
    }
    return distinctions.every(([a,b])=>!components.get(a).has(b));
  }
  function partitionOK(equalities,distinctions){
    return partitions.some(blocks=>{
      const index=new Map();blocks.forEach((block,i)=>block.forEach(v=>index.set(v,i)));
      return equalities.every(([a,b])=>index.get(a)===index.get(b))&&distinctions.every(([a,b])=>index.get(a)!==index.get(b));
    });
  }
  if(partitions.length!==15)throw Error("Partition enumeration failed");
  let compared=0;
  for(let e=0;e<64;e++)for(let d=0;d<64;d++){
    const equalities=subset(e,pairs),distinctions=subset(d,pairs);
    if(closureOK(equalities,distinctions)!==partitionOK(equalities,distinctions))throw Error("Oracle mismatch");
    compared++;
  }
  const claims=[["a","b"],["b","c"],["a","d"]],D=[["c","d"]];
  const cases=Array.from({length:8},(_,mask)=>{
    const E=subset(mask,claims),consistent=closureOK(E,D);
    if(consistent!==(mask!==7))throw Error("Local case mismatch");
    return{accepted_equalities:E,consistent};
  });
  const repairs=claims.map((edge,i)=>({retracted:edge,consistent:closureOK(claims.filter((_,j)=>j!==i),D)}));
  if(repairs.some(r=>!r.consistent))throw Error("Repair mismatch");
  if(closureOK([],[["a","a"]])||partitionOK([],[["a","a"]]))throw Error("Reflexive inequality failure");
  // A constructed comparison: common-whole membership does not enter the
  // numerical-identity relation. Including it as identity creates a false conflict.
  const typedClaims=[{pair:["a","b"],type:"common-whole"},{pair:["b","c"],type:"common-whole"}];
  const separateParts=[["a","c"]];
  const typedLinks=typedClaims.filter(r=>r.type==="numerical-identity").map(r=>r.pair);
  const typedCaseOK=closureOK(typedLinks,separateParts);
  const untypedCaseOK=closureOK(typedClaims.map(r=>r.pair),separateParts);
  if(!typedCaseOK||untypedCaseOK)throw Error("Relation comparison failed");
  return{
    schema:"zanistarast.finite-identity-check.v1",article_code:"ZS-HEB-C06",revision:"v01-r02",
    kind:"INTERNAL_FINITE_MODEL_CHECK",vertices,partitions:partitions.length,
    equality_inequality_configurations:compared,all_graph_partition_comparisons_agree:true,
    oracle:"Independent enumeration of all 15 set partitions of four records",
    local_case:cases,consistent_case_subsets:cases.filter(r=>r.consistent).length,
    inconsistent_case_subsets:cases.filter(r=>!r.consistent).length,
    minimum_equality_link_retractions_with_D_fixed:1,repairs,
    typed_comparison:{kind:"CONSTRUCTED_NOT_HISTORICAL_OR_EMPIRICAL",membership_retyped_consistent:typedCaseOK,membership_wrongly_used_as_identity_consistent:untypedCaseOK},
    empirical_validation:false,metaphysical_validation:false,independent_peer_review:false,
    limits:"Finite enumeration corroborates the written general proof; it does not establish a true identity criterion."
  };
}

const result = finiteCheck();
console.log(JSON.stringify(result, null, 2));

