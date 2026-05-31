/**
 * SPEC-Datei für Unit Tests - Hier würden Tests stehen
 * Diese Datei wird nicht verwendet, wenn du keine Tests schreibst
 * Du kannst sie ignorieren oder löschen
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FighterDetailComponent } from './fighter-detail.component';

describe('FighterDetailComponent', () => {
  let component: FighterDetailComponent;
  let fixture: ComponentFixture<FighterDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ FighterDetailComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FighterDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});


