import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { CreateGuard } from './offer-letter/guards/create.guard';
import { UpdateGuard } from './offer-letter/guards/update.guard';
import { OfferLettersListComponent } from './offer-letter/offer-letters-list/offer-letters-list.component';
import { SubmitOfferLetterComponent } from './offer-letter/submit-offer-letter/submit-offer-letter.component';

const routes: Routes = [
	{ path: 'offer-letter', component: OfferLettersListComponent },
	{ path: 'offer-letter/create', component: SubmitOfferLetterComponent, canActivate: [CreateGuard] },
	{ path: 'offer-letter/update/:id', component: SubmitOfferLetterComponent, canActivate: [UpdateGuard] },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class OfferSettingsRoutingModule {}
