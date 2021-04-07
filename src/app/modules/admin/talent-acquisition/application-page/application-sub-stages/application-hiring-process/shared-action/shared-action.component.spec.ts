import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SharedActionComponent } from './shared-action.component';

describe('SharedActionComponent', () => {
	let component: SharedActionComponent;
	let fixture: ComponentFixture<SharedActionComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SharedActionComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SharedActionComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
