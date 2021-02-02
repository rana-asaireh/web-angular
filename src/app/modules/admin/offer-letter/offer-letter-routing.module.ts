import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { SubmitOfferLetterComponent } from './submit-offer-letter/submit-offer-letter.component';
import { CreateGuard } from './guards/create.guard';

const routes: Routes = [{ path: '', component: SubmitOfferLetterComponent, canActivate: [CreateGuard] }];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class OfferLetterRoutingModule {}
