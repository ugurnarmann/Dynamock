import jakarta.enterprise.context.ApplicationScoped;

@ApplicationScoped
public class Startup {
/*
    @Inject
    Scheduler scheduler;

    public void scheduleJob() throws Exception {
        // Quartz Job Detail: Job'un ne yapacağını tanımlar
        JobDetail jobDetail = JobBuilder.newJob(MockAutoDeleteJob.class)
                //.withIdentity("mockDeleteJob", "group1")
                .build();

        // Trigger: Job'un ne zaman çalışacağını tanımlar
        Trigger trigger = TriggerBuilder.newTrigger()
                .withIdentity("myTrigger", "group1")
                .withSchedule(CronScheduleBuilder.cronSchedule("0/10 * * * * ?")) // her 10 saniyede bir çalıştır
                .build();

        // Job'u Scheduler'a ekleyin
        scheduler.scheduleJob(jobDetail, trigger);
    }
*/
}
