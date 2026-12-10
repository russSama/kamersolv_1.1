import { useNavigate } from 'react-router-dom';
import ProblemForm from '../components/forms/ProblemForm';

export default function AddProblem({ user, onAdd }) {
  const navigate = useNavigate();

  const submit = async data => {
    const problem = await onAdd(data);
    navigate(`/problemes/${problem.id}`);
  };

  return (
    <section className="page narrow">
      <ProblemForm onSubmit={submit} onCancel={() => navigate('/')} />
    </section>
  );
}
