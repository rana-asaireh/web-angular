import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ActionsSheetModalComponent } from './actions-sheet-modal.component';

describe('ActionsSheetModalComponent', () => {
	let component: ActionsSheetModalComponent;
	let fixture: ComponentFixture<ActionsSheetModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ActionsSheetModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ActionsSheetModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
