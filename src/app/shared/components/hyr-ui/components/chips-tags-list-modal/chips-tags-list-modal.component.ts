import { TranslateService } from '@ngx-translate/core';
import { Component, ContentChild, Input, OnInit, ViewChild } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-chips-tags-list-modal',
	templateUrl: './chips-tags-list-modal.component.html',
	styleUrls: ['./chips-tags-list-modal.component.scss'],
})
export class ChipsTagsListModalComponent implements OnInit {
	@Input() modalTitle!: string;
	@Input() itemsLength!: number | undefined;
	@Input() showMoreLength!: number;
	@Input() alignItems: '' | 'align-items-end' = '';
	@Input() justifyContent: '' | 'justify-content-end' = '';
	@Input() showMoreLabel?: string;
	@Input() alignMoreButtonWithColAndAlignRight = false;
	@Input() moreButtonWithW100 = false;
	@Input() noWrapBreakPoint?: 'sm' | 'md' | 'lg' | 'xl' | 'xxl' | 'xxxl';
	@Input() withH100 = false;
	@Input() alignButtonBottom = false;
	@ViewChild('modal') modal: any;
	@ContentChild('itemTemplate') itemTemplateRef: any;
	@ContentChild('modalTemplate') modalTemplateRef: any;
	modalSchema!: ModalWrapper;

	constructor(public modalService: NgbModal, public translateService: TranslateService) {}

	ngOnInit(): void {
		this.modalSchema = {
			title: this.modalTitle,
			isSubmitButtonShown: false,
		};
	}

	showMoreClicked($event: Event): void {
		$event.stopPropagation();
		this.modalService.open(this.modal, { centered: true });
	}

	closeModalClicked(): void {
		this.modalService.dismissAll();
	}
}
