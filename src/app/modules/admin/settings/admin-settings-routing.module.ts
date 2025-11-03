import { ThemeComponent } from './theme/theme.component';
import { NewVersionNavigationGuard } from './theme/guards/new-version-navigation-guard';
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

const routes: Routes = [{ path: 'theme', component: ThemeComponent, canActivate: [NewVersionNavigationGuard] }];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class AdminSettingsRoutingModule {}
