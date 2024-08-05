import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrgStructureInfoComponent } from './org-structure-info.component';

describe('OrgStructureInfoComponent', () => {
	let component: OrgStructureInfoComponent;
	let fixture: ComponentFixture<OrgStructureInfoComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [OrgStructureInfoComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(OrgStructureInfoComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
