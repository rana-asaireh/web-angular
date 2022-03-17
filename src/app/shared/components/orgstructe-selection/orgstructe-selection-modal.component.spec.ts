import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrgStructeSelectionModalComponent } from './orgstructe-selection-modal.component';

describe('OrgStructeSelectionModalComponent', () => {
	let component: OrgStructeSelectionModalComponent;
	let fixture: ComponentFixture<OrgStructeSelectionModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [OrgStructeSelectionModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(OrgStructeSelectionModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
