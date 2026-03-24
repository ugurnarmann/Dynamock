package com.example.jobs;

import com.example.data.entities.Mocks;
import com.example.data.entities.Mocks$;
import com.example.data.entities.Settings;
import com.example.data.entities.Settings$;
import com.speedment.jpastreamer.application.JPAStreamer;
import io.quarkus.scheduler.Scheduled;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import java.time.LocalDateTime;
import java.util.logging.Logger;

import static com.example.costants.AppConstants.MOCK_AUTO_DELETE_JOB_TIME;

@ApplicationScoped
public class MockAutoDeleteJob {

    @Inject
    JPAStreamer jpaStreamer;

    private static final Logger LOG = Logger.getLogger(MockAutoDeleteJob.class.getName());


    @Scheduled(cron = "0 0 0 * * ?")
    @Transactional
    public void execute() {

        var setting = jpaStreamer.stream(Settings.class)
                .filter(Settings$.key.equal(MOCK_AUTO_DELETE_JOB_TIME))
                .findFirst().orElse(null);

        if (setting == null){

            return;

        }

        var isScheduleJob = Boolean.parseBoolean(setting.value);

        if (isScheduleJob) {

            LOG.info(MockAutoDeleteJob.class.getSimpleName() + "Job is started");

            var activeMocks = jpaStreamer.stream(Mocks.class)
                    .filter(Mocks$.isEnabled.isTrue())
                    .toList();

            for (var activeMock : activeMocks) {

                activeMock.isEnabled = false;
                activeMock.updatedAt = LocalDateTime.now();
                activeMock.updatedBy = MockAutoDeleteJob.class.getSimpleName();
            }

            Mocks.flush();

            LOG.info(MockAutoDeleteJob.class.getSimpleName() + "Job is finished. Deleted mock count: " + activeMocks.size());

        }


    }


}
