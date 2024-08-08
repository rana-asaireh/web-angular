import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DelegateFormModalComponent } from './delegate-form-modal.component';

describe('DelegateFormModalComponent', () => {
	let component: DelegateFormModalComponent;
	let fixture: ComponentFixture<DelegateFormModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [DelegateFormModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(DelegateFormModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
