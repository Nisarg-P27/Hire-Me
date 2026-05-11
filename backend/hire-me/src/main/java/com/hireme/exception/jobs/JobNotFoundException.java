package com.hireme.exception.jobs;

public class JobNotFoundException extends RuntimeException{
  public JobNotFoundException(){
    super("Job doesn't Exists!");
  }
}
