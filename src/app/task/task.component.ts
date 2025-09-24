import { Component, Input } from '@angular/core';
import { NgStyle } from '@angular/common';
@Component({
  selector: 'app-task',
  standalone: true,
  imports: [NgStyle],
  templateUrl: './task.component.html',
  styleUrl: './task.component.css'
})
export class TaskComponent {
@Input() taskTitle: string = 'New Task';
@Input() isDone: boolean = false;

  
markAsDone() {
this.isDone = true;
  }
  
}
