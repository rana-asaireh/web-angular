import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Profile } from '@shared/models/profile.model';
import { checkSectionIfExisted } from '@shared/utilities/profile-section';

@Component({
	selector: 'hyr-profile-base',
	templateUrl: './profile-base.component.html',
	styleUrls: ['./profile-base.component.scss'],
})
export class ProfileBaseComponent implements OnInit {
	@Input() fields: Profile | undefined;
	@Output() sectionUpdated = new EventEmitter<any>();

	schema = {};
	sectionExisted = false;
	modalOptions = {
		ariaLabelledBy: 'modal-basic-title',
		centered: true,
		scrollable: true,
		size: 'xl',
		animation: true,
		windowClass: 'modal-dialog-scrollable w-100 text-capitalize',
	};
	sectionData = {};
	modalContent: any;
	constructor(public modalService: NgbModal) {}

	ngOnInit(): void {
		[this.sectionExisted, this.schema] = checkSectionIfExisted(this.schema, this.fields);
	}

	openModal(content: any, type: string, fields: any[] = []): void {
		if (this.fields) {
			const modal = this.modalService.open(content, this.modalOptions);
			if (this.fields[type]) {
				modal.componentInstance.sectionData = { value: this.fields[type] };
			} else {
				if (this.fields) {
					const values = Object.keys(this.schema)
						.map((field: any) => {
							if (field && this.fields && this.fields[field]) {
								return {
									name: field,
									value: this.fields[field],
								};
							}
							return;
						})
						.filter((field: any) => {
							return field !== undefined;
						});
					modal.componentInstance.sectionData = values;
				}
			}
			if (modal.componentInstance.fields) {
				modal.componentInstance.fields = fields;
			}
			modal.result.then(
				result => {
					if (result) {
						this.sectionUpdated.emit({ updated: true });
					}
				},
				() => {},
			);
		}
	}
}
