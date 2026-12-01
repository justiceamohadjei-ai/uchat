import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MessageCircle, Users, Radio, CircleDot, Settings, Search, Plus, ArrowLeft, Send, MoreVertical, Paperclip, Smile, CheckCheck, LockKeyhole, X, Camera, UserRound, UserPlus, Image, AtSign } from 'lucide-react';

const tabs = [['chats','Chats',MessageCircle],['groups','Groups',Users],['channels','Channels',Radio],['status','Status',CircleDot]];
const initials = value => (value || '?').trim().split(/[\\s_]+/).map(x=>x[0]).slice(0,2).join('').toUpperCase();
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };

export default function App() {
  const [profile,setProfile] = useState(()=>read('uchat_profile',null));
  const [chats,setChats] = useState(()=>read('uchat_chats',[]));
  const [groups,setGroups] = useState(()=>read('uchat_groups',[]));
  const [channels,setChannels] = useState(()=>read('uchat_channels',[]));
  const [statuses,setStatuses] = useState(()=>read('uchat_statuses',[]));
  const [tab,setTab] = useState('chats');
  const [active,setActive] = useState(null);
  const [search,setSearch] = useState('');
  const [draft,setDraft] = useState('');
  const [modal,setModal] = useState(()=>read('uchat_profile',null)?'':'welcome');
  const [username,setUsername] = useState('');
  const [displayName,setDisplayName] = useState('');
  const [photo,setPhoto] = useState('');
  const [query,setQuery] = useState('');
  const [groupName,setGroupName] = useState('');
  const [channelName,setChannelName] = useState('');
  const [statusText,setStatusText] = useState('');
  const [notice,setNotice] = useState('');
  const photoInput = useRef(null);
  const me = profile;
  const chosen = chats.find(c=>c.id===active);
  const list = useMemo(()=>{
    const source = tab==='groups'?groups:tab==='channels'?channels:tab==='status'?statuses:chats;
    return source.filter(x=>(x.name||x.text||'').toLowerCase().includes(search.toLowerCase()));
  },[tab,groups,channels,statuses,chats,search]);

  useEffect(()=>{ localStorage.setItem('uchat_profile',JSON.stringify(profile)); },[profile]);
  useEffect(()=>{ localStorage.setItem('uchat_chats',JSON.stringify(chats)); },[chats]);
  useEffect(()=>{ localStorage.setItem('uchat_groups',JSON.stringify(groups)); },[groups]);
  useEffect(()=>{ localStorage.setItem('uchat_channels',JSON.stringify(channels)); },[channels]);
  useEffect(()=>{ localStorage.setItem('uchat_statuses',JSON.stringify(statuses)); },[statuses]);

  function choosePhoto(e) {
    const file=e.target.files?.[0]; if(!file) return;
    if(!file.type.startsWith('image/')) { setNotice('Choose an image file.'); return; }
    if(file.size>2*1024*1024) { setNotice('Please choose a photo smaller than 2 MB.'); return; }
    const reader=new FileReader(); reader.onload=()=>setPhoto(String(reader.result)); reader.readAsDataURL(file);
  }
  function saveProfile(e) {
    e.preventDefault();
    const clean=username.trim().toLowerCase().replace(/^@/,'');
    if(!/^[a-z0-9_]{3,20}$/.test(clean)) { setNotice('Username must be 3–20 characters using letters, numbers or underscores.'); return; }
    setProfile({username:clean,name:displayName.trim()||clean,photo});
    setNotice(''); setModal('');
  }
  function send(e) {
    e.preventDefault(); if(!draft.trim()||!chosen) return;
    setChats(cs=>cs.map(c=>c.id===active?{...c,preview:draft.trim(),time:'Now',messages:[...(c.messages||[]),{from:'me',text:draft.trim(),time:'Now'}]}:c));
    setDraft('');
  }
  function searchUsername(e) {
    e.preventDefault();
    const clean=query.trim().replace(/^@/,'').toLowerCase();
    if(!clean) { setNotice('Enter a username to search.'); return; }
    setNotice('No uChat account found with that username.');
  }
  function createGroup(e) {
    e.preventDefault(); if(!groupName.trim()) return;
    setGroups(gs=>[{id:Date.now(),name:groupName.trim(),description:'New group',members:1,time:'Now'} ,...gs]);
    setGroupName(''); setModal(''); setTab('groups');
  }
  function createChannel(e) {
    e.preventDefault(); if(!channelName.trim()) return;
    setChannels(cs=>[{id:Date.now(),name:channelName.trim(),description:'Your channel',followers:0,time:'Now'},...cs]);
    setChannelName(''); setModal(''); setTab('channels');
  }
  function createStatus(e) {
    e.preventDefault(); if(!statusText.trim()) return;
    setStatuses(ss=>[{id:Date.now(),text:statusText.trim(),name:'My status',time:'Now'},...ss]);
    setStatusText(''); setModal(''); setTab('status');
  }
  const Avatar=({src,label,small=false})=><div className={'avatar '+(small?'small':'')}>{src?<img src={src} alt="Profile"/>:initials(label)}</div>;

  return <div className="app">
    <header><div className="brand"><span className="logo"><MessageCircle/></span>uChat</div><div className="headerActions"><button title="New chat" onClick={()=>{setModal('newchat');setQuery('');setNotice('')}}><Plus/></button><button title="Profile and settings" onClick={()=>setModal('profile')}><Settings/></button></div></header>
    <main>
      <aside className={active?'hideMobile':''}>
        <div className="heading"><div><small>YOUR WORLD. YOUR CONVERSATIONS.</small><h1>{tab==='chats'?'Chats':tab[0].toUpperCase()+tab.slice(1)}</h1></div><button className="add" title="Create" onClick={()=>setModal(tab==='groups'?'group':tab==='channels'?'channel':tab==='status'?'status':'newchat')}><Plus/></button></div>
        <div className="search"><Search/><input placeholder={tab==='chats'?'Search chats':tab==='groups'?'Search groups':tab==='channels'?'Search channels':'Search status'} value={search} onChange={e=>setSearch(e.target.value)}/></div>
        <nav>{tabs.map(([id,label,Icon])=><button className={tab===id?'selected':''} onClick={()=>{setTab(id);setActive(null);setSearch('')}} key={id}><Icon/><span>{label}</span></button>)}</nav>
        {tab==='chats'?<div className="list">{list.map(c=><button className="contact" key={c.id} onClick={()=>setActive(c.id)}><Avatar src={c.photo} label={c.name}/><div className="details"><div><b>{c.name}</b><time>{c.time||''}</time></div><div><span>{c.preview||'Start a conversation'}</span></div></div></button>)}{!list.length&&<div className="emptyList"><MessageCircle/><b>No chats yet</b><span>Search for a uChat username to start a conversation.</span><button className="textAction" onClick={()=>setModal('newchat')}>Find people</button></div>}</div>:null}
        {tab==='groups'?<div className="list">{list.map(g=><button className="contact" key={g.id}><div className="avatar groupAvatar"><Users/></div><div className="details"><div><b>{g.name}</b><time>{g.time}</time></div><div><span>{g.members} member{g.members===1?'':'s'}</span></div></div></button>)}{!list.length&&<div className="emptyList"><Users/><b>No groups yet</b><span>Create a group and invite people who have uChat accounts.</span><button className="textAction" onClick={()=>setModal('group')}>Create group</button></div>}</div>:null}
        {tab==='channels'?<div className="list">{list.map(c=><div className="contact" key={c.id}><div className="avatar channelAvatar"><Radio/></div><div className="details"><div><b>{c.name}</b><time>{c.time}</time></div><div><span>{c.followers} followers</span></div></div></div>)}{!list.length&&<div className="emptyList"><Radio/><b>No channels yet</b><span>Follow updates from channels you care about.</span><button className="textAction" onClick={()=>setModal('channel')}>Create channel</button></div>}</div>:null}
        {tab==='status'?<div className="list"><button className="contact" onClick={()=>setModal('status')}><div className="statusRing"><Avatar src={me?.photo} label={me?.name||'Me'}/><Plus/></div><div className="details"><div><b>My status</b></div><div><span>Add a status update</span></div></div></button>{list.map(s=><div className="contact" key={s.id}><div className="statusRing"><Avatar src={me?.photo} label={me?.name||'Me'}/></div><div className="details"><div><b>{s.name}</b><time>{s.time}</time></div><div><span>{s.text}</span></div></div></div>)}</div>:null}
        <footer><LockKeyhole/> Your conversations belong to you.</footer>
      </aside>
      <section className={'conversation '+(!active?'hideMobile':'')}>
        {chosen?<><div className="chathead"><button className="back" onClick={()=>setActive(null)}><ArrowLeft/></button><Avatar src={chosen.photo} label={chosen.name} small/><div className="person"><b>{chosen.name}</b><small>@{chosen.username||'uchat-user'}</small></div><div className="tools"><button><MoreVertical/></button></div></div><div className="messages"><div className="notice"><LockKeyhole/> Messages are stored on this device only in this prototype.</div>{(chosen.messages||[]).map((m,i)=><div className={'bubble '+(m.from==='me'?'mine':'')} key={i}>{m.text}{m.from==='me'&&<CheckCheck/>}</div>)}</div><form className="composer" onSubmit={send}><button type="button" title="Emoji"><Smile/></button><input placeholder="Message" value={draft} onChange={e=>setDraft(e.target.value)}/><button type="button" title="Attach"><Paperclip/></button><button className="send" type="submit"><Send/></button></form></>:<div className="welcome"><div className="welcomeLogo"><MessageCircle/></div><h2>Welcome to uChat</h2><p>Find people by username and start a conversation. Your chat list will appear here.</p><button className="primary" onClick={()=>setModal('newchat')}><UserPlus/> Find people</button><small><LockKeyhole/> Username-first messaging</small></div>}
      </section>
    </main>
    {modal&&<div className={'shade '+(modal==='newchat'?'findPeopleShade':'')} onClick={()=>{if(modal!=='welcome')setModal('')}}><div className={'modal '+(modal==='newchat'?'findPeopleScreen':'')} onClick={e=>e.stopPropagation()}>
      <div className="modalTitle">{modal==='newchat'?<><button className="findPeopleBack" aria-label="Back" onClick={()=>{setModal('');setNotice('')}}><ArrowLeft/></button><h2>Find people</h2><button aria-label="Close" onClick={()=>{setModal('');setNotice('')}}><X/></button></>:<><h2>{({welcome:'Create your uChat profile',profile:'Your profile',group:'Create a group',channel:'Create a channel',status:'Add a status'})[modal]}</h2>{modal!=='welcome'&&<button onClick={()=>{setModal('');setNotice('')}}><X/></button>}</>}</div>
      {modal==='welcome'?<form onSubmit={saveProfile}><p className="muted">Choose a username people can use to find you. You can add a photo now or later.</p><div className="photoPicker"><button type="button" className="photoButton" onClick={()=>photoInput.current?.click()}>{photo?<img src={photo} alt="Selected profile"/>:<Camera/>}</button><span>Profile photo</span><input ref={photoInput} type="file" accept="image/*" hidden onChange={choosePhoto}/></div><label>Display name</label><input className="field" placeholder="Your name" value={displayName} onChange={e=>setDisplayName(e.target.value)}/><label>Username</label><div className="usernameField"><AtSign/><input placeholder="yourusername" value={username} onChange={e=>{setUsername(e.target.value);setNotice('')}}/></div><small className="hint">3–20 characters · letters, numbers and underscores</small>{notice&&<p className="noticeText">{notice}</p>}<button className="primary wide" type="submit">Enter uChat</button></form>:null}
      {modal==='profile'?<><div className="profileEditor"><button className="photoButton" onClick={()=>photoInput.current?.click()}>{me?.photo?<img src={me.photo} alt="Profile"/>:<Camera/>}</button><div><b>{me?.name}</b><span>@{me?.username}</span></div></div><input ref={photoInput} type="file" accept="image/*" hidden onChange={e=>{const file=e.target.files?.[0];if(file&&file.size<=2*1024*1024){const r=new FileReader();r.onload=()=>setProfile(p=>({...p,photo:String(r.result)}));r.readAsDataURL(file)}else if(file)setNotice('Please choose a photo smaller than 2 MB.')}}/><label>Display name</label><input className="field" value={displayName||me?.name||''} onChange={e=>setDisplayName(e.target.value)}/><label>Username</label><input className="field" value={'@'+(me?.username||'')} disabled/><p className="muted">Your username is your unique uChat identity.</p><button className="primary wide" onClick={()=>{setProfile(p=>({...p,name:displayName.trim()||p.name}));setDisplayName('');setModal('')}}>Save profile</button>{notice&&<p className="noticeText">{notice}</p>}</>:null}
      {modal==='newchat'?<form className="findPeopleForm" onSubmit={searchUsername}><p className="muted">Find friends on uChat by their username.</p><label>Search username</label><div className="usernameField"><AtSign/><input autoFocus placeholder="Search username" value={query} onChange={e=>{setQuery(e.target.value);setNotice('')}}/></div><button className="primary wide" type="submit"><Search/> Search uChat</button>{notice&&<div className="searchResult"><UserRound/><b>No results</b><span>{notice}</span></div>}</form>:null}
      {modal==='group'?<form onSubmit={createGroup}><p className="muted">Create a group. Adding and inviting registered members requires the uChat user directory.</p><label>Group name</label><input className="field" placeholder="e.g. SHS Study Group" value={groupName} onChange={e=>setGroupName(e.target.value)}/><button className="primary wide" type="submit">Create group</button></form>:null}
      {modal==='channel'?<form onSubmit={createChannel}><p className="muted">Create a channel to share announcements and updates.</p><label>Channel name</label><input className="field" placeholder="Channel name" value={channelName} onChange={e=>setChannelName(e.target.value)}/><button className="primary wide" type="submit">Create channel</button></form>:null}
      {modal==='status'?<form onSubmit={createStatus}><p className="muted">Share a short text update. Status expiry and photo/video uploads need online storage.</p><label>Your update</label><textarea className="field statusInput" placeholder="What's happening?" value={statusText} onChange={e=>setStatusText(e.target.value)}/><button className="primary wide" type="submit">Post status</button></form>:null}
    </div></div>}
  </div>;
}
