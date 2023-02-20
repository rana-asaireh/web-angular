import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { User, Role } from '@shared/models/user.model';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { TranslateService } from '@ngx-translate/core';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { FilesService } from '@shared/services/files.service';
import { DomSanitizer } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { OrgStructure } from '@shared/models/org-structure';
import { ShowMoreModaList } from '@shared/models/show-more-modal-model';

@Component({
	selector: 'hyr-users-item',
	templateUrl: './users-item.component.html',
	styleUrls: ['./users-item.component.scss'],
})
export class UserItemComponent implements OnInit {
	@Input() user!: User;
	@Input() canCreate = false;
	@Input() canEdit = false;
	@Input() canDelete = false;
	@Input() currentLang!: string;
	@Output() deleteModal = new EventEmitter<any>();
	@Output() openUserModal = new EventEmitter<any>();
	profile_picture: any = '';
	formattedRoles!: ShowMoreModaList;
	formattedOrgStructures!: ShowMoreModaList;

	constructor(
		public modalService: NgbModal,
		public translateService: TranslateService,
		public paginationService: PaginationService,
		private filesService: FilesService,
		private sanitizer: DomSanitizer,
		private router: Router,
	) {}

	ngOnInit(): void {
		this.getProfileImage();
		this.formatOrgStructures();
		this.formatRoles();
	}

	formatRoles(): void {
		this.formattedRoles = this.user?.roles?.map((role: Role) => {
			return {
				name: role.translations?.[this.currentLang]?.name || role.name,
				_id: role._id,
				icon: 'ri-question-fill',
				isClickable: !role.fixed,
				isShowIcon: role.fixed && role.translations?.[this.currentLang]?.description,
			};
		}) as ShowMoreModaList;
	}

	formatOrgStructures(): void {
		this.formattedOrgStructures = this.user?.admin_org_structures?.map((orgStructures: OrgStructure) => {
			return {
				name: orgStructures.name,
				isClickable: false,
			};
		}) as ShowMoreModaList;
	}

	showFixedRoleDescription($event: any): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.header = this.translateService.instant('settings.roles.description');
		modal.componentInstance.body = this.user.roles.find((role: Role) => role._id === $event._id)?.translations?.[
			this.currentLang
		]?.description;
		modal.result.then(
			() => {},
			() => {},
		);
	}

	viewRole($event: any): void {
		const selectedRole = this.user.roles.find((role: Role) => role._id === $event._id);
		if (selectedRole && !selectedRole.fixed) {
			this.modalService.dismissAll();
			this.router.navigateByUrl(`/admin/roles/view/${$event._id}`);
		}
	}

	getProfileImage(): void {
		if (this.user.profile_picture) {
			this.filesService.getFile(this.user.profile_picture).subscribe(res => {
				const objectURL = URL.createObjectURL(res);
				this.profile_picture = this.sanitizer.bypassSecurityTrustUrl(objectURL);
			});
		}
	}
}
