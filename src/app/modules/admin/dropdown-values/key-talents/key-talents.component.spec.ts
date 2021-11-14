import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KeyTalentsComponent } from './key-talents.component';

describe('KeyTalentsComponent', () => {
	let component: KeyTalentsComponent;
	let fixture: ComponentFixture<KeyTalentsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [KeyTalentsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(KeyTalentsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
