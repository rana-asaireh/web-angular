import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InputBuilderModalComponent } from './input-builder-modal.component';

describe('InputBuilderModalComponent', () => {
	let component: InputBuilderModalComponent;
	let fixture: ComponentFixture<InputBuilderModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [InputBuilderModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(InputBuilderModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
