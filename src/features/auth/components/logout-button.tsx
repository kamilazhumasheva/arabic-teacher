import { signOutAction } from '../actions';
import { Button } from '@/shared/ui/button';

export function LogoutButton() {
  return (
    <form action={signOutAction}>
      <Button type="submit" variant="outline" size="sm">
        Выйти
      </Button>
    </form>
  );
}
