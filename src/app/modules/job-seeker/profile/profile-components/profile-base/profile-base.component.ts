import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Profile } from '@shared/models/profile.model';
import { SchemaGeneratorService } from '../../../complete-registration-form/services/schema-generator.service';

@Component({
	selector: 'hyr-profile-base',
	templateUrl: './profile-base.component.html',
	styleUrls: ['./profile-base.component.scss'],
})
export class ProfileBaseComponent implements OnInit {
	@Input() fields: Profile | undefined;
	@Input() editable = true;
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
	constructor(public modalService: NgbModal, public schemaGeneratorService: SchemaGeneratorService) {}

	ngOnInit(): void {
		[this.sectionExisted, this.schema] = this.checkSectionIfExisted(this.schema, this.fields);
	}

	checkSectionIfExisted(schema: any, fields: any): any[] {
		let sectionExisted = false;
		Object.keys(schema).map((key: any) => {
			schema[key].existed = fields && key in fields;
			sectionExisted = sectionExisted || schema[key].existed;
		});
		return [sectionExisted, schema];
	}

	openModal(content: any, type: string, fields: any[] = []): void {
		if (this.fields) {
			const modal = this.modalService.open(content, this.modalOptions);
			if (this.fields[type]) {
				modal.componentInstance.sectionData = { value: this.fields[type] };
			} else {
				if (this.fields) {
					const values = Object.keys(this.schema).map((field: any) => {
						if (field && this.fields && this.fields[field]) {
							return {
								name: field,
								value: this.fields[field],
							};
						}
						return {
							name: field,
							value: '',
						};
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
