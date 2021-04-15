import { Routes } from '@angular/router';
import { ThemeComponent } from './theme/theme.component';
import { AccessGuard } from './theme/guards/access.guard';

const routes: Routes = [{ path: 'theme', component: ThemeComponent, canActivate: [AccessGuard] }];
export default routes;
