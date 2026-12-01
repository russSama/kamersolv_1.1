import AccountMenu from '../components/auth/AccountMenu';
export default function Account({user,onLogout}){return <section className="page narrow"><AccountMenu user={user} onLogout={onLogout}/></section>}
