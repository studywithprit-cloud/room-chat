const {test}=require("node:test");
const assert=require("node:assert/strict");
const {attachRooms}=require("./rooms");

test("public rooms enforce membership and use the authenticated sender",async()=>{
  const handlers={}, events=[],joined=new Set();
  const socket={connected:true,data:{name:"Alice"},on:(k,f)=>{handlers[k]=f;},
    emit:(...args)=>events.push(args),join:k=>joined.add(k),leave:k=>joined.delete(k)};
  const io={on:(_,f)=>f(socket),to:k=>({emit:(event,data)=>events.push([k,event,data])})};
  const db={create:async x=>x,find:()=>({sort:()=>({limit:n=>{
    assert.equal(n,50);return [2,1];
  }})})};
  attachRooms(io,db);
  await handlers.joinRoom("a");
  assert.deepEqual(events.pop(),["loadMessages",[1,2]]);
  await handlers.joinRoom("b");
  assert.deepEqual([...joined],["chat:b"]);
  await handlers.sendRoomMessage({room:"a",text:"test"});
  assert.equal(events.pop()[0],"roomError");
  await handlers.sendRoomMessage({room:"b",text:" hello ",username:"Other"});
  const [channel,,data]=events.pop();
  assert.equal(channel,"chat:b");
  assert.equal(data.username,"Alice");
  assert.equal(data.text,"hello");
  socket.join=async()=>{throw Error("offline")};
  await handlers.joinRoom("c");
  await handlers.sendRoomMessage({room:"c",text:"blocked"});
  assert.equal(events.pop()[0],"roomError");
  socket.join=k=>joined.add(k);
  await handlers.joinRoom("b");
  db.create=async()=>{throw Error()};
  await handlers.sendRoomMessage({room:"b",text:"test"});
  assert.equal(events.pop()[0],"roomError");
});

test("task removal is scoped to the signed-in owner",async t=>{
  const Task=require("./models/Task");
  const {deleteTask}=require("./controllers/taskController");
  const id="a".repeat(24);
  const res={json:x=>x,status(code){this.code=code;return this}};
  t.mock.method(Task,"findOneAndDelete",async query=>{
    assert.deepEqual(query,{_id:id,userId:"alice"});
    return null;
  });
  await deleteTask({user:{id:"alice"},params:{id}},res);
  assert.equal(res.code,404);
});

test("malformed recommendations return a validation error",async ()=>{
  const {getRecommendations}=require("./controllers/recommendationController");
  const res={status(n){this.code=n;return this},json:x=>x};
  await getRecommendations({body:{tasks:[null]}},res);
  assert.equal(res.code,400);
});
