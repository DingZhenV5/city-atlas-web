const fs=require('fs'),THREE=require('../../jinling/three.min.js')
eval(fs.readFileSync('model.js','utf8')+'\n'+fs.readFileSync('temple.js','utf8')+'\n exportModel(buildTower(false),"明代琉璃塔"); exportModel(buildTower(true),"现代保护塔"); let group=buildTemple();let tower=buildTower(false).root;tower.name="明代琉璃塔";group.add(tower);exportModel({root:group},"大报恩寺院落")')
function exportModel({root},name){
 let doc={asset:{version:"2.0",generator:"Jinling • Dabaоen temple study"},scene:0,scenes:[{nodes:[0]}],nodes:[],meshes:[],materials:[],buffers:[],bufferViews:[],accessors:[]},chunks=[],sz=0,meshes=new Map(),mats=new Map(),tris=0
 function add(attr,index=false,pos=false){
 let a=attr.array,n=attr.itemSize,b=Buffer.from(a.buffer,a.byteOffset,a.byteLength)
 let ac={bufferView:doc.bufferViews.length,componentType:index?(a.BYTES_PER_ELEMENT===2?5123:5125):5126,count:attr.count,type:index?'SCALAR':n===2?'VEC2':'VEC3'}
 if(pos){
 let box=new THREE.Box3().setFromBufferAttribute(attr);ac.min=box.min.toArray();ac.max=box.max.toArray()
 }
 doc.bufferViews.push({buffer:0,byteOffset:sz,byteLength:b.length,target:index?34963:34962})
 let pad=(4-b.length%4)%4;chunks.push(b,Buffer.alloc(pad));sz+=b.length+pad
 return doc.accessors.push(ac)-1
 }
 function embed(){
 if(doc.images)return
 doc.images=[];doc.textures=[]
 for(let file of ['glaze','surface','normal']){
 let b=fs.readFileSync(file+'.png'),pad=(4-b.length%4)%4
 let n=doc.bufferViews.push({buffer:0,byteLength:b.length,byteOffset:sz})-1
 doc.textures.push({source:doc.images.length})
 doc.images.push({bufferView:n,mimeType:"image/png",name:file})
 chunks.push(b,Buffer.alloc(pad));sz+=b.length+pad
 }
 }
 function walk(obj,label){
 obj.updateMatrix();let data={matrix:obj.matrix.toArray(),name:obj.name||label},id=doc.nodes.push(data)-1
 if(obj.isMesh){
 let g=obj.geometry,m=obj.material;tris+=g.index.count/3
 if(!mats.has(m))mats.set(m,doc.materials.push({doubleSided:true,alphaMode:m.transparent?'BLEND':'OPAQUE',pbrMetallicRoughness:{baseColorFactor:[1,1,1,m.opacity],roughnessFactor:m.roughness,metallicFactor:m.metalness}})-1)
 let textured=m.roughness===1&&m.metalness===1
 if(textured){
 embed()
 let def=doc.materials[mats.get(m)]
 def.normalTexture={index:2,scale:.78}
 def.pbrMetallicRoughness.baseColorTexture={index:0}
 def.pbrMetallicRoughness.metallicRoughnessTexture={index:1}
 }
 if(!meshes.has(g)){
 let a=g.attributes
 meshes.set(g,doc.meshes.push({primitives:[{attributes:{POSITION:add(a.position,false,true),NORMAL:add(a.normal),COLOR_0:add(a.color),...(textured?{TEXCOORD_0:add(a.uv)}:{})},indices:add(g.index,true),material:mats.get(m)}]})-1)}
 data.mesh=meshes.get(g)
 }
 if(obj.children.length)data.children=obj.children.map((o,j)=>walk(o,id===0?(o.isMesh?'塔刹':name.startsWith('明')?'层 '+(j+1):'层 '+(1+Math.floor(j/3))+' '+['主体','挑台','玻璃'][j%3]):label+' / '+(j+1)))
 return id
 }
 walk(root,name);doc.buffers.push({byteLength:sz})
 let js=Buffer.from(JSON.stringify(doc));js=Buffer.concat([js,Buffer.alloc((4-js.length%4)%4,32)])
 let header=Buffer.alloc(20),bin=Buffer.alloc(8)
 ;[0x46546c67,2,28+sz+js.length,js.length,0x4e4f534a].forEach((a,j)=>header.writeUInt32LE(a,4*j))
 bin.writeUInt32LE(sz,0);bin.writeUInt32LE(0x004e4942,4)
 fs.writeFileSync(name+'.glb',Buffer.concat([header,js,bin,...chunks]))
 let box=new THREE.Box3().setFromObject(root,true)
 console.log(name,box.min.toArray(),box.max.toArray(),tris,sz)
}
