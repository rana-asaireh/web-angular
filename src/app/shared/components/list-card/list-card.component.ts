import { Component, Input, OnInit, Output, EventEmitter, ContentChild, TemplateRef } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { apiPaths } from '@shared/api-paths';
import { FilesService } from '@shared/services/files.service';
@Component({
	selector: 'hyr-list-card',
	templateUrl: './list-card.component.html',
	styleUrls: ['./list-card.component.scss'],
})
export class ListCardComponent implements OnInit {
	@ContentChild('actionsTemplate') actionsTemplateRef!: TemplateRef<any>;
	@Input() id?: any = null;
	@Input() label: any = null;
	@Input() canDelete = true;
	@Input() canEdit = true;
	@Input() canReorder = false;
	@Input() canRestore = false;
	@Input() isIconCard = false;
	@Input() iconPath = '';
	@Input() deleted = false;
	@Input() canDownload = false;
	@Input() isActive = false;
	@Input() showActiveLabel = false;
	@Input() whiteBackGround = true;
	@Input() createdOn?: string | Date;
	@Input() iconClass?: string;
	@Input() inputType?: string;
	@Output() delete = new EventEmitter();
	@Output() edit = new EventEmitter();
	@Output() download = new EventEmitter();
	apiPaths = apiPaths;
	encodeURIComponent = encodeURIComponent;
	iconError = false;
	icon = '';
	imageLoaded = false;

	constructor(private filesService: FilesService, private sanitizer: DomSanitizer) {}

	ngOnInit(): void {
		this.filesService.getFile(this.iconPath).subscribe(res => {
			const objectURL = URL.createObjectURL(res);
			this.icon = this.sanitizer.bypassSecurityTrustUrl(objectURL) as string;
		});
	}
}
