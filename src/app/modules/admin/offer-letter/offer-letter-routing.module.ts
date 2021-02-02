import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { SubmitOfferLetterComponent } from './submit-offer-letter/submit-offer-letter.component';
import { CreateGuard } from './guards/create.guard';
import { UpdateGuard } from './guards/update.guard';
import { OfferLettersListComponent } from './offer-letters-list/offer-letters-list.component';

const routes: Routes = [
	{ path: '', component: OfferLettersListComponent },
	{ path: 'create', component: SubmitOfferLetterComponent, canActivate: [CreateGuard] },
	{ path: 'update/:id', component: SubmitOfferLetterComponent, canActivate: [UpdateGuard] },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class OfferLetterRoutingModule {}
