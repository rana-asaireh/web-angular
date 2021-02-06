import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrgStructurePreviewComponent } from './org-structure-preview.component';

describe('OrgStructurePreviewComponent', () => {
	let component: OrgStructurePreviewComponent;
	let fixture: ComponentFixture<OrgStructurePreviewComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [OrgStructurePreviewComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(OrgStructurePreviewComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
