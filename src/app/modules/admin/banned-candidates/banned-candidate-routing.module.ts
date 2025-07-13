import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { BannedCandidatesComponent } from './banned-candidates.component';
import { BannedCandidatesGuard } from './banned-candidates.guard';

const routes: Routes = [{ path: '', component: BannedCandidatesComponent, canActivate: [BannedCandidatesGuard] }];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class BannedCandidatesRoutingModule {}
