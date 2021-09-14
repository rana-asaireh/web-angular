import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';

@Component({
	selector: 'hyr-evaluation-form-layout-list',
	templateUrl: './evaluation-form-layout-list.component.html',
	styleUrls: ['./evaluation-form-layout-list.component.scss'],
})
export class EvaluationFormLayoutListComponent implements OnInit {
	canCreate = true;
	canDelete = true;
	canEdit = true;

	constructor(private router: Router, private translateService: TranslateService, private modalService: NgbModal) {}

	ngOnInit(): void {}

	onEditLayout(): void {
		this.router.navigate(['admin/settings/theme/evaluation-form-layout/update']);
	}

	onDeleteLayout(): void {
		const modal = this.modalService.open(ModalComponent);
		modal.componentInstance.body = this.translateService.instant('settings.theme.layout_delete_confirmation');
		modal.result
			.then(
				() => {
					// delete
				},
				() => {},
			)
			.catch(() => {})
			.finally();
	}
}
