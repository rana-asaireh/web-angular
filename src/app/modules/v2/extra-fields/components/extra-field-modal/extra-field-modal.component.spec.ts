import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExtraFieldModalComponent } from './extra-field-modal.component';

describe('ExtraFieldModalComponent', () => {
	let component: ExtraFieldModalComponent;
	let fixture: ComponentFixture<ExtraFieldModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ExtraFieldModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ExtraFieldModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
