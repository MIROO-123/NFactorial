import { useLocation } from 'wouter';

export function BackButton() {
  const [, navigate] = useLocation();

  const goBack = () => {
    if (window.history.length > 1) {
      window.history.back();
      return;
    }

    navigate('/');
  };

  return (
    <button className="back-link" type="button" onClick={goBack}>
      ← Назад
    </button>
  );
}

