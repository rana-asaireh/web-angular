import { Component, Input } from '@angular/core';
import { HiringOfferModel } from '@shared/models/hiring-offer.model';

@Component({
	selector: 'hyr-shared-approve-offer-info',
	templateUrl: './shared-approve-offer-info.component.html',
	styleUrls: ['./shared-approve-offer-info.component.scss'],
})
export class SharedApproveOfferInfoComponent {
	@Input() offer!: HiringOfferModel
	editorConfig = {
		readOnly : true,
		allowedContent: true,
		removeButtons: 'Subscript,Superscript',
		autoGrow_minHeight: 250,
		autoGrow_maxHeight: 800,
		extraPlugins: ['pagebreak', 'bidi', 'font', 'justify', 'simpleImageUpload', 'autogrow'],
	};
}
