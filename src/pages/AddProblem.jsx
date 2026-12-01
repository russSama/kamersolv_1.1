import { useNavigate } from 'react-router-dom'; import ProblemForm from '../components/forms/ProblemForm';
export default function AddProblem({user,onAdd}){const navigate=useNavigate();return <section className="page narrow"><ProblemForm user={user} onSubmit={data=>{const p=onAdd(data);navigate(`/problemes/${p.id}`)}} onCancel={()=>navigate('/')}/></section>}
